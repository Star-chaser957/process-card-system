const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { ProcessCard, ProcessStep, StepConfig } = require('../models');
const { generatePDF } = require('../utils/pdfGenerator');
const archiver = require('archiver');
const dayjs = require('dayjs');
const { v4: uuidv4 } = require('uuid');

// 获取工序配置
router.get('/step-configs', async (req, res) => {
  try {
    const configs = await StepConfig.findAll({
      where: { isActive: true },
      order: [['stepOrder', 'ASC']]
    });
    res.json({ success: true, data: configs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 获取工艺卡列表
router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword, startDate, endDate } = req.query;
    const where = {};

    if (keyword) {
      where[Op.or] = [
        { cardNo: { [Op.like]: `%${keyword}%` } },
        { planOrderNo: { [Op.like]: `%${keyword}%` } },
        { customerCode: { [Op.like]: `%${keyword}%` } },
        { productName: { [Op.like]: `%${keyword}%` } }
      ];
    }

    if (startDate && endDate) {
      where.createTime = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { count, rows } = await ProcessCard.findAndCountAll({
      where,
      order: [['createTime', 'DESC']],
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize)
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 获取单张工艺卡详情
router.get('/:id', async (req, res) => {
  try {
    const card = await ProcessCard.findByPk(req.params.id, {
      include: [{
        model: ProcessStep,
        as: 'steps',
        order: [['stepOrder', 'ASC']]
      }]
    });

    if (!card) {
      return res.status(404).json({ success: false, message: '工艺卡不存在' });
    }

    res.json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 创建工艺卡
router.post('/', async (req, res) => {
  const transaction = await require('../models').sequelize.transaction();

  try {
    const { card, steps } = req.body;

    // 生成单据编号
    const cardNo = `PC${dayjs().format('YYYYMMDD')}-${uuidv4().slice(0, 6).toUpperCase()}`;

    // 创建主表
    const newCard = await ProcessCard.create({
      ...card,
      cardNo
    }, { transaction });

    // 创建工序明细
    if (steps && steps.length > 0) {
      const stepRecords = steps.map((step, index) => ({
        cardId: newCard.id,
        stepName: step.stepName,
        stepOrder: step.stepOrder || index,
        department: step.department,
        specialFeature: step.specialFeature,
        processType: step.processType,
        processOptions: step.processOptions,
        processParams: step.processParams,
        qualityRequirement: step.qualityRequirement,
        deliveryTime: step.deliveryTime,
        otherRequirement: step.otherRequirement
      }));

      await ProcessStep.bulkCreate(stepRecords, { transaction });
    }

    await transaction.commit();

    const result = await ProcessCard.findByPk(newCard.id, {
      include: [{ model: ProcessStep, as: 'steps' }]
    });

    res.json({ success: true, data: result });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ success: false, message: error.message });
  }
});

// 更新工艺卡
router.put('/:id', async (req, res) => {
  const transaction = await require('../models').sequelize.transaction();

  try {
    const { card, steps } = req.body;
    const cardId = req.params.id;

    // 更新主表
    await ProcessCard.update(card, {
      where: { id: cardId },
      transaction
    });

    // 删除旧工序
    await ProcessStep.destroy({
      where: { cardId },
      transaction
    });

    // 创建新工序
    if (steps && steps.length > 0) {
      const stepRecords = steps.map((step, index) => ({
        cardId,
        stepName: step.stepName,
        stepOrder: step.stepOrder || index,
        department: step.department,
        specialFeature: step.specialFeature,
        processType: step.processType,
        processOptions: step.processOptions,
        processParams: step.processParams,
        qualityRequirement: step.qualityRequirement,
        deliveryTime: step.deliveryTime,
        otherRequirement: step.otherRequirement
      }));

      await ProcessStep.bulkCreate(stepRecords, { transaction });
    }

    await transaction.commit();

    const result = await ProcessCard.findByPk(cardId, {
      include: [{ model: ProcessStep, as: 'steps' }]
    });

    res.json({ success: true, data: result });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ success: false, message: error.message });
  }
});

// 删除工艺卡
router.delete('/:id', async (req, res) => {
  try {
    await ProcessCard.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 导出单张PDF
router.get('/:id/pdf', async (req, res) => {
  try {
    const card = await ProcessCard.findByPk(req.params.id, {
      include: [{ model: ProcessStep, as: 'steps' }]
    });

    if (!card) {
      return res.status(404).json({ success: false, message: '工艺卡不存在' });
    }

    const pdf = await generatePDF(card.toJSON(), card.steps.map(s => s.toJSON()));

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${card.cardNo}.pdf"`);
    res.send(pdf);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 批量导出PDF
router.post('/batch-export', async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || ids.length === 0) {
      return res.status(400).json({ success: false, message: '请选择要导出的工艺卡' });
    }

    const cards = await ProcessCard.findAll({
      where: { id: ids },
      include: [{ model: ProcessStep, as: 'steps' }]
    });

    const archive = archiver('zip', { zlib: { level: 9 } });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="工艺卡批量导出_${dayjs().format('YYYYMMDD_HHmmss')}.zip"`);

    archive.pipe(res);

    for (const card of cards) {
      const pdf = await generatePDF(card.toJSON(), card.steps.map(s => s.toJSON()));
      archive.append(pdf, { name: `${card.cardNo}.pdf` });
    }

    await archive.finalize();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
