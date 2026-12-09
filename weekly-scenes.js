// 所有场景均为教学模拟，数值和视觉元素仅用于当前判断。
const sceneRecords = {
  W01: {
    intro: '你在自助服务机上提交申请。试着按下确认，再观察你能从屏幕知道什么。',
    action: '按下确认',
    before: '<div class="scene-device"><small>自助服务 · 提交申请</small><strong>确认资料</strong><p>申请单已准备好</p></div>',
    after: '<div class="scene-device"><small>自助服务 · 提交申请</small><strong>确认资料</strong><p>申请单已准备好</p></div><p class="scene-caption">点击后屏幕仍停在原处。后台实际在处理请求。</p>',
  },
  W02: {
    intro: '你负责比较两套操作面板。任务是在同一个操作位置准确确认试次。',
    action: '打开两版面板',
    before: '<div class="scene-device"><strong>按钮形状对照</strong><p>查看两版草图，再决定怎样安排比较。</p></div>',
    after: '<div class="scene-split"><div class="scene-device"><small>A 版</small><strong class="shape-square">确认</strong></div><div class="scene-device"><small>B 版</small><strong class="shape-circle">确认</strong></div></div>',
  },
  W03: {
    intro: '你在检查一轮检测器记录。先查看系统报告，再打开本轮的实际情况。',
    action: '核对实际情况',
    before: '<div class="scene-device"><small>检测器记录</small><strong>系统报告：发现目标</strong><p>实际情况：待核对</p></div>',
    after: '<div class="scene-split"><div class="scene-device"><small>系统报告</small><strong>发现目标</strong></div><div class="scene-device"><small>实际情况</small><strong>无目标</strong></div></div>',
  },
  W04: {
    intro: '你接班监看设备。值班同学说，最近大家听到提示也不急着处理了。先翻近期记录。',
    action: '查看近期报警记录',
    before: '<div class="scene-device"><small>设备监看台</small><strong>报警记录</strong><p>显示最近四次查验</p></div>',
    after: '<ol class="scene-events"><li>09:12 报警 · 查验未见异常</li><li>09:18 报警 · 查验未见异常</li><li>09:26 报警 · 查验未见异常</li><li>09:41 报警 · 查验发现异常</li></ol>',
  },
  W05: {
    intro: '选课开放。你面对电脑准备提交「工程心理学」。点击提交后观察屏幕上的状态。',
    action: '提交工程心理学',
    before: '<div class="scene-classroom"><img src="assets/classroom.webp" alt=""><div class="scene-classroom-screen"><span>选课开放</span><strong>工程心理学</strong><small>周三 14:00</small></div></div>',
    after: '<div class="scene-classroom"><img src="assets/classroom.webp" alt=""><div class="scene-classroom-screen"><span>名额已满</span><strong>工程心理学</strong><small>周三 14:00</small></div></div>',
  },
  W06: {
    intro: '桌上有一块视觉搜索板。目标同时由两条线索定义：红色和字母 O。',
    action: '开始搜索',
    before: '<div class="scene-device"><small>视觉搜索板</small><strong>目标：红色 O</strong><p>开始后，在图形中选出目标。</p></div>',
    after: '<div class="scene-device"><small>视觉搜索板</small><strong>同时检查颜色与形状</strong></div>',
  },
  W07: {
    intro: '你在帮同学看一份两组数据。点开图上三个时间点的读数，再想怎样让比较更省力。',
    action: '查看两组读数',
    before: '<div class="scene-device"><small>两组趋势</small><strong>比较每个时间点的差值</strong></div>',
    after: '<table class="scene-table"><caption>两组读数（示意）</caption><thead><tr><th>组别</th><th>时点 1</th><th>时点 2</th><th>时点 3</th></tr></thead><tbody><tr><th scope="row">甲</th><td>12</td><td>16</td><td>18</td></tr><tr><th scope="row">乙</th><td>8</td><td>10</td><td>13</td></tr></tbody></table>',
  },
  W08: {
    intro: '你面朝东站在校园入口。打开一张北向上的地图，判断要朝身体哪个方向走。',
    action: '打开校园地图',
    before: '<div class="scene-device"><small>当前位置</small><strong>校园入口</strong><p>你面朝东</p></div>',
    after: '<div class="activity-map"><span class="map-up">地图上方：北</span><span class="map-library">图书馆</span><span class="map-entry">入口 · 面朝东</span></div>',
  },
  W09: {
    intro: '你要比较两门课的时间和冲突信息。读完第一页，再切到第二页看看要记住什么。',
    action: '切到第二页',
    before: '<div class="scene-device"><small>第 1 页</small><strong>工程心理学</strong><p>周三 14:00 · 无冲突</p></div>',
    after: '<div class="scene-device"><small>第 2 页</small><strong>心理统计学</strong><p>周三 14:00 · 与已选课程冲突</p></div>',
  },
};
