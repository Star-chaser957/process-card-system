-- 创建数据库
CREATE DATABASE IF NOT EXISTS process_card DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE process_card;

-- 工艺卡主表
CREATE TABLE IF NOT EXISTS process_cards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  card_no VARCHAR(50) NOT NULL COMMENT '单据编号',
  plan_order_no VARCHAR(100) COMMENT '计划单号',
  customer_code VARCHAR(100) COMMENT '客户代码',
  order_date DATE COMMENT '接单日期',
  product_name VARCHAR(200) COMMENT '产品名称',
  material VARCHAR(100) COMMENT '材质',
  delivery_date DATE COMMENT '交付日期',
  specification VARCHAR(100) COMMENT '规格',
  quantity DECIMAL(10, 2) COMMENT '数量',
  delivery_status VARCHAR(50) COMMENT '交货状态',
  standard VARCHAR(200) COMMENT '执行标准',
  technical_requirements TEXT COMMENT '技术要求',
  creator VARCHAR(50) COMMENT '填单人',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_card_no (card_no),
  INDEX idx_plan_order (plan_order_no),
  INDEX idx_customer (customer_code),
  INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工序明细表
CREATE TABLE IF NOT EXISTS process_steps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  card_id INT NOT NULL COMMENT '工艺卡ID',
  step_name VARCHAR(50) NOT NULL COMMENT '工序名称',
  step_order INT NOT NULL COMMENT '工序顺序',
  department VARCHAR(100) COMMENT '生产部门',
  special_feature VARCHAR(50) COMMENT '特殊特性',
  process_type VARCHAR(50) COMMENT '工艺类型',
  process_options JSON COMMENT '工艺选项（复选框）',
  process_params JSON COMMENT '工艺参数（温度、时长等）',
  quality_requirement TEXT COMMENT '质量要求',
  delivery_time DATETIME COMMENT '交付时间',
  other_requirement TEXT COMMENT '其他要求',
  FOREIGN KEY (card_id) REFERENCES process_cards(id) ON DELETE CASCADE,
  INDEX idx_card_step (card_id, step_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工序配置表（用于动态配置工序）
CREATE TABLE IF NOT EXISTS step_configs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  step_name VARCHAR(50) NOT NULL COMMENT '工序名称',
  step_code VARCHAR(50) NOT NULL COMMENT '工序代码',
  step_order INT NOT NULL COMMENT '显示顺序',
  has_department BOOLEAN DEFAULT TRUE COMMENT '是否有生产部门',
  has_special_feature BOOLEAN DEFAULT TRUE COMMENT '是否有特殊特性',
  process_options JSON COMMENT '工艺选项配置',
  quality_fields JSON COMMENT '质量要求字段',
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE KEY uk_step_code (step_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 初始化工序配置数据
INSERT INTO step_configs (step_name, step_code, step_order, process_options, quality_fields) VALUES
('炼钢', 'steel_making', 1,
 '[{"label": "非真空感应炉", "value": "non_vacuum_induction"}, {"label": "非真空感应炉+AOD", "value": "non_vacuum_aod"}, {"label": "真空感应炉", "value": "vacuum_induction"}, {"label": "电渣", "value": "esr"}]',
 '["锭型", "支数", "重量", "成分"]'),

('开坯', 'blooming', 2,
 '[{"label": "热轧", "value": "hot_rolling"}, {"label": "热锻", "value": "hot_forging"}]',
 '["直径", "长度"]'),

('锯床', 'sawing', 3, '[]', '["长度"]'),

('修磨', 'grinding', 4,
 '[{"label": "点修", "value": "spot_repair"}, {"label": "全抛", "value": "full_polish"}, {"label": "其他", "value": "other"}]',
 '["外观"]'),

('成型', 'forming', 5,
 '[{"label": "轧制", "value": "rolling"}, {"label": "锻造", "value": "forging"}]',
 '["直径", "长度"]'),

('精整', 'finishing', 6, '[]', '["直径", "长度", "外观", "金相"]'),

('酸洗', 'pickling', 7, '[]', '["外观"]'),

('热处理', 'heat_treatment', 8,
 '[{"label": "退火", "value": "annealing"}, {"label": "固溶", "value": "solution"}, {"label": "调质", "value": "quenching_tempering"}, {"label": "时效", "value": "aging"}, {"label": "其他", "value": "other"}]',
 '["性能"]'),

('矫直', 'straightening', 9, '[]', '["直线度"]'),

('剥皮', 'peeling', 10, '[]', '["直径", "外观"]'),

('冷拉', 'cold_drawing', 11,
 '[{"label": "喷丸", "value": "shot_blasting"}, {"label": "焊接", "value": "welding"}, {"label": "拉拔", "value": "drawing"}, {"label": "切断", "value": "cutting"}]',
 '["直径", "外观", "性能"]'),

('压光', 'sizing', 12, '[]', '["直径", "直线度"]'),

('定尺', 'cutting_length', 13, '[]', '["长度"]'),

('抛光', 'polishing', 14, '[]', '["直径", "粗糙度"]'),

('倒角', 'chamfering', 15, '[]', '["C角"]'),

('研磨', 'lapping', 16, '[]', '["直径", "粗糙度", "直线度", "研磨道次"]'),

('探伤', 'inspection', 17,
 '[{"label": "UT（手持）", "value": "ut_manual"}, {"label": "UT（自动）", "value": "ut_auto"}, {"label": "其他", "value": "other"}]',
 '["缺陷等级"]'),

('终检', 'final_check', 18,
 '[{"label": "成分", "value": "composition"}, {"label": "外观", "value": "appearance"}, {"label": "尺寸", "value": "dimension"}, {"label": "长度", "value": "length"}, {"label": "直线度", "value": "straightness"}, {"label": "拉伸四项", "value": "tensile"}, {"label": "硬度", "value": "hardness"}, {"label": "冲击", "value": "impact"}, {"label": "晶粒度", "value": "grain_size"}, {"label": "其他", "value": "other"}]',
 '[]'),

('包装', 'packaging', 19, '[]', '["包装质量", "包装方式", "防护要求"]');
