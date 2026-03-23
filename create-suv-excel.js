const ExcelJS = require('exceljs');

// SUV 数据 - 10 万以下车型
const suvData = [
  {
    "品牌": "比亚迪",
    "车型": "元 UP",
    "类型": "纯电",
    "价格区间": "9.68-11.98 万",
    "续航": "301-401km",
    "亮点": "品牌口碑好，技术均衡，适合城市通勤",
    "适合人群": "城市通勤、年轻用户、首次购车"
  },
  {
    "品牌": "奇瑞",
    "车型": "瑞虎 5x",
    "类型": "燃油",
    "价格区间": "5.99-8.09 万",
    "续航": "N/A",
    "亮点": "性价比高，空间优于同级，底盘舒适",
    "适合人群": "预算有限、注重可靠性的家庭用户"
  },
  {
    "品牌": "吉利",
    "车型": "缤越",
    "类型": "燃油",
    "价格区间": "6.98-9.98 万",
    "续航": "N/A",
    "亮点": "动力强劲，外观运动，配置丰富",
    "适合人群": "年轻消费者、追求驾驶乐趣"
  },
  {
    "品牌": "宝骏",
    "车型": "悦也 Plus",
    "类型": "纯电",
    "价格区间": "8.98-10.58 万",
    "续航": "303-401km",
    "亮点": "方盒子造型，个性化设计，用车成本低",
    "适合人群": "个性潮流用户、短途城市出行"
  },
  {
    "品牌": "长安",
    "车型": "UNI-Z",
    "类型": "燃油/插混",
    "价格区间": "9.99-12.99 万",
    "续航": "N/A",
    "亮点": "科技感强，大尺寸中控屏，L2 辅助驾驶",
    "适合人群": "追求科技配置的家庭用户"
  },
  {
    "品牌": "埃安",
    "车型": "i60",
    "类型": "增程",
    "价格区间": "10.28 万起",
    "续航": "210km 纯电",
    "亮点": "大五座空间，五连杆悬架，座椅通风加热按摩",
    "适合人群": "家庭用户、追求舒适空间"
  },
  {
    "品牌": "长安启源",
    "车型": "全新 Q05",
    "类型": "纯电",
    "价格区间": "9.99-11.99 万",
    "续航": "530km",
    "亮点": "智能驾驶硬件堆料，座舱芯片性能强",
    "适合人群": "看重智驾技术的用户"
  },
  {
    "品牌": "吉利几何",
    "车型": "E 萤火虫",
    "类型": "纯电",
    "价格区间": "6.98-8.98 万",
    "续航": "301-401km",
    "亮点": "性价比高，满足基础出行需求",
    "适合人群": "预算有限的入门用户"
  },
  {
    "品牌": "哪吒",
    "车型": "AYA",
    "类型": "纯电",
    "价格区间": "7.38-8.98 万",
    "续航": "301-401km",
    "亮点": "性价比高，基础配置齐全",
    "适合人群": "预算有限的入门用户"
  },
  {
    "品牌": "哈弗",
    "车型": "H6 国潮版",
    "类型": "燃油",
    "价格区间": "8.99-10.99 万",
    "续航": "N/A",
    "亮点": "经典车型，配置丰富，市场保有量大",
    "适合人群": "追求实用性的家庭用户"
  },
  {
    "品牌": "捷达",
    "车型": "VS5",
    "类型": "燃油",
    "价格区间": "8.69-11.79 万",
    "续航": "N/A",
    "亮点": "德系品质，可靠性高，保值率好",
    "适合人群": "注重品牌可靠性的用户"
  },
  {
    "品牌": "五菱",
    "车型": "星光 560",
    "类型": "混动",
    "价格区间": "9.98-12.98 万",
    "续航": "N/A",
    "亮点": "省油经济，空间宽敞",
    "适合人群": "注重用车成本的家庭"
  }
];

async function createExcel() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('10 万以下 SUV 推荐');

  // 设置列
  worksheet.columns = [
    { header: '品牌', key: '品牌', width: 12 },
    { header: '车型', key: '车型', width: 15 },
    { header: '类型', key: '类型', width: 10 },
    { header: '价格区间', key: '价格区间', width: 15 },
    { header: '续航', key: '续航', width: 12 },
    { header: '核心亮点', key: '亮点', width: 35 },
    { header: '适合人群', key: '适合人群', width: 30 }
  ];

  // 设置表头样式
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, size: 12 };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };

  // 添加数据
  suvData.forEach((item, index) => {
    const row = worksheet.addRow(item);
    // 隔行着色
    if ((index + 1) % 2 === 0) {
      row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF2F2F2' }
      };
    }
  });

  // 添加标题
  worksheet.mergeCells('A1:G1');
  const titleRow = worksheet.getRow(1);
  titleRow.getCell(1).value = '2026 年 10 万以下 SUV 车型推荐清单';
  titleRow.getCell(1).font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
  titleRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
  titleRow.height = 30;

  // 重新设置表头（因为合并了单元格）
  const dataHeaderRow = worksheet.getRow(2);
  dataHeaderRow.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
  dataHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };

  // 添加数据来源和日期
  const lastRowNum = suvData.length + 3;
  worksheet.getCell(`A${lastRowNum}`).value = `数据来源：Tavily 搜索 | 生成日期：${new Date().toLocaleDateString('zh-CN')}`;
  worksheet.getCell(`A${lastRowNum}`).font = { italic: true, size: 9, color: { argb: 'FF888888' } };
  worksheet.mergeCells(`A${lastRowNum}:G${lastRowNum}`);

  // 保存文件
  const path = require('path');
  const os = require('os');
  const desktopPath = path.join(os.homedir(), 'Desktop');
  const filePath = path.join(desktopPath, '10 万以下 SUV 车型推荐.xlsx');

  await workbook.xlsx.writeFile(filePath);
  console.log(`✅ Excel 文件已保存到：${filePath}`);
}

createExcel().catch(console.error);
