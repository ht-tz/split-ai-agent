export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 类型枚举
    'type-enum': [
      2,
      'always',
      [
        'feat',     // 新功能
        'fix',      // 修复
        'docs',     // 文档
        'style',    // 格式
        'refactor', // 重构
        'perf',     // 性能
        'test',     // 测试
        'build',    // 构建
        'ci',       // CI
        'chore',    // 杂务
        'revert',   // 回滚
      ],
    ],
    // 作用域枚举
    'scope-enum': [
      2,
      'always',
      [
        'api',       // 后端 API
        'web',       // 前端
        'shared',    // 共享包
        'ui',        // UI 组件
        'database',  // 数据库
        'config',    // 配置
        'docker',    // Docker
        'ci',        // CI/CD
        'deps',      // 依赖
        'release',   // 发布
      ],
    ],
    // 主题长度
    'subject-max-length': [2, 'always', 100],
    // 类型必须小写
    'type-case': [2, 'always', 'lower-case'],
    // 主题不能为空
    'subject-empty': [2, 'never'],
  },
};
