const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

// 工艺卡主表
const ProcessCard = sequelize.define('ProcessCard', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cardNo: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'card_no'
  },
  planOrderNo: {
    type: DataTypes.STRING(100),
    field: 'plan_order_no'
  },
  customerCode: {
    type: DataTypes.STRING(100),
    field: 'customer_code'
  },
  orderDate: {
    type: DataTypes.DATEONLY,
    field: 'order_date'
  },
  productName: {
    type: DataTypes.STRING(200),
    field: 'product_name'
  },
  material: {
    type: DataTypes.STRING(100)
  },
  deliveryDate: {
    type: DataTypes.DATEONLY,
    field: 'delivery_date'
  },
  specification: {
    type: DataTypes.STRING(100)
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2)
  },
  deliveryStatus: {
    type: DataTypes.STRING(50),
    field: 'delivery_status'
  },
  standard: {
    type: DataTypes.STRING(200)
  },
  technicalRequirements: {
    type: DataTypes.TEXT,
    field: 'technical_requirements'
  },
  creator: {
    type: DataTypes.STRING(50)
  }
}, {
  tableName: 'process_cards',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time'
});

// 工序明细表
const ProcessStep = sequelize.define('ProcessStep', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cardId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'card_id',
    references: {
      model: ProcessCard,
      key: 'id'
    }
  },
  stepName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'step_name'
  },
  stepOrder: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'step_order'
  },
  department: {
    type: DataTypes.STRING(100)
  },
  specialFeature: {
    type: DataTypes.STRING(50),
    field: 'special_feature'
  },
  processType: {
    type: DataTypes.STRING(50),
    field: 'process_type'
  },
  processOptions: {
    type: DataTypes.JSON,
    field: 'process_options'
  },
  processParams: {
    type: DataTypes.JSON,
    field: 'process_params'
  },
  qualityRequirement: {
    type: DataTypes.TEXT,
    field: 'quality_requirement'
  },
  deliveryTime: {
    type: DataTypes.DATE,
    field: 'delivery_time'
  },
  otherRequirement: {
    type: DataTypes.TEXT,
    field: 'other_requirement'
  }
}, {
  tableName: 'process_steps',
  timestamps: false
});

// 工序配置表
const StepConfig = sequelize.define('StepConfig', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  stepName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'step_name'
  },
  stepCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'step_code'
  },
  stepOrder: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'step_order'
  },
  hasDepartment: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'has_department'
  },
  hasSpecialFeature: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'has_special_feature'
  },
  processOptions: {
    type: DataTypes.JSON,
    field: 'process_options'
  },
  qualityFields: {
    type: DataTypes.JSON,
    field: 'quality_fields'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'step_configs',
  timestamps: false
});

// 关联关系
ProcessCard.hasMany(ProcessStep, { foreignKey: 'card_id', as: 'steps' });
ProcessStep.belongsTo(ProcessCard, { foreignKey: 'card_id' });

module.exports = {
  sequelize,
  ProcessCard,
  ProcessStep,
  StepConfig
};
