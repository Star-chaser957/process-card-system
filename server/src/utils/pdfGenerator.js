const puppeteer = require('puppeteer');
const handlebars = require('handlebars');
const dayjs = require('dayjs');
const fs = require('fs');
const path = require('path');

// 注册辅助函数
handlebars.registerHelper('formatDate', function(date) {
  return date ? dayjs(date).format('YYYY-MM-DD') : '';
});

handlebars.registerHelper('checked', function(value, options) {
  if (Array.isArray(value)) {
    return value.includes(options.hash.value) ? '☑' : '☐';
  }
  return value === options.hash.value ? '☑' : '☐';
});

handlebars.registerHelper('json', function(context) {
  return JSON.stringify(context);
});

// 读取模板
const getTemplate = () => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'SimSun', '宋体', serif; font-size: 10pt; line-height: 1.4; }
    .header { display: flex; align-items: center; margin-bottom: 10px; }
    .logo { width: 60px; height: 30px; margin-right: 10px; }
    .company-name { font-size: 14pt; font-weight: bold; color: #c00; }
    .doc-title { text-align: center; font-size: 16pt; font-weight: bold; margin: 15px 0; }
    .doc-code { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 9pt; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #000; padding: 4px 6px; text-align: center; font-size: 9pt; }
    th { background-color: #f5f5f5; }
    .header-row td { font-weight: bold; background-color: #f9f9f9; }
    .step-cell { text-align: left; }
    .checkbox { font-family: 'Segoe UI Symbol', sans-serif; }
    .small-text { font-size: 8pt; }
    .signature-row td { height: 40px; vertical-align: bottom; }
    .note { margin-top: 10px; font-size: 9pt; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div style="color: #c00; font-weight: bold;">江苏星火集团</div>
      <div style="font-size: 8pt;">JIANGSU XIHU GROUP</div>
    </div>
  </div>

  <div class="doc-title">钢棒/型钢 生产工艺卡</div>

  <div class="doc-code">
    <span>XH/D-03068</span>
    <span>No. {{card.cardNo}}</span>
  </div>

  <!-- 基础信息 -->
  <table>
    <tr class="header-row">
      <td width="12%">计划单号</td>
      <td width="21%">{{card.planOrderNo}}</td>
      <td width="12%">客户代码</td>
      <td width="21%">{{card.customerCode}}</td>
      <td width="12%">接单日期</td>
      <td width="22%">{{formatDate card.orderDate}}</td>
    </tr>
    <tr>
      <td>产品名称</td>
      <td>{{card.productName}}</td>
      <td>材质</td>
      <td>{{card.material}}</td>
      <td>交付日期</td>
      <td>{{formatDate card.deliveryDate}}</td>
    </tr>
    <tr>
      <td>规格</td>
      <td>{{card.specification}}</td>
      <td>数量</td>
      <td>{{card.quantity}}</td>
      <td>交货状态</td>
      <td>{{card.deliveryStatus}}</td>
    </tr>
    <tr>
      <td>执行标准</td>
      <td colspan="5">{{card.standard}}</td>
    </tr>
    <tr>
      <td>技术要求</td>
      <td colspan="5">{{card.technicalRequirements}}</td>
    </tr>
  </table>

  <!-- 工艺流程 -->
  <table style="margin-top: 10px;">
    <tr>
      <th width="5%">工序</th>
      <th width="8%">生产<br>部门</th>
      <th width="6%">特殊<br>特性</th>
      <th width="30%">工艺/制造</th>
      <th width="25%">质量要求</th>
      <th width="8%">交付<br>时间</th>
      <th width="8%">其他<br>要求</th>
    </tr>
    {{#each steps}}
    <tr>
      <td>{{stepName}}</td>
      <td>{{department}}</td>
      <td>{{specialFeature}}</td>
      <td class="step-cell">
        {{#if processOptions}}
          {{#each processOptions}}
            <span class="checkbox">☑</span> {{label}}
          {{/each}}
        {{/if}}
        {{#if processParams}}
          <br>
          {{#each processParams}}
            {{@key}}: {{this}}
          {{/each}}
        {{/if}}
      </td>
      <td class="step-cell">{{qualityRequirement}}</td>
      <td>{{formatDate deliveryTime}}</td>
      <td>{{otherRequirement}}</td>
    </tr>
    {{/each}}
  </table>

  <!-- 签名区 -->
  <table style="margin-top: 10px;">
    <tr class="header-row">
      <td width="25%">编制/日期</td>
      <td width="25%">确认/日期</td>
      <td width="25%">审核/日期</td>
      <td width="25%">批准/日期</td>
    </tr>
    <tr class="signature-row">
      <td></td>
      <td></td>
      <td></td>
      <td></td>
    </tr>
  </table>

  <div class="note">
    备注：适用于钢棒生产。特性符号：关键特性 S，重要特性■，过程特性△。
  </div>
</body>
</html>
  `;
};

// 生成 PDF
async function generatePDF(card, steps) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    const template = handlebars.compile(getTemplate());
    const html = template({ card, steps });

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdf = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
    });

    return pdf;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePDF };
