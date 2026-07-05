# Prisma Migrate Skill

管理数据库迁移和 Schema 变更。

## 使用方式

当用户需要修改数据库 Schema 时，执行以下步骤：

## 流程

### 1. 修改 Schema
编辑 `packages/database/prisma/schema.prisma`

### 2. 生成 Prisma Client
```bash
pnpm db:generate
```

### 3. 推送变更（开发环境）
```bash
pnpm db:push
```

### 4. 创建迁移（生产环境）
```bash
pnpm db:migrate
```

### 5. 填充测试数据
```bash
pnpm db:seed
```

## Schema 规范

### 命名规范
- 表名：PascalCase (`User`, `AgentRun`)
- 字段名：camelCase (`createdAt`, `userId`)
- 关联名：PascalCase (`Agent`, `Session`)

### 必需字段
每个表必须包含：
```prisma
id        String   @id @default(cuid())
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
```

### 软删除（可选）
```prisma
deletedAt DateTime?
```

### 索引优化
```prisma
@@index([userId])
@@index([createdAt])
```

## 注意事项

1. 修改 Schema 后必须运行 `pnpm db:generate`
2. 生产环境使用 `pnpm db:migrate` 而非 `db:push`
3. 删除字段前先确认没有代码引用
4. 添加非空字段需要设置默认值
