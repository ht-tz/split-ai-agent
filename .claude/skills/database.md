# Database Skill

数据库管理和维护操作。

## 使用方式

当用户需要进行数据库操作时，执行相应命令。

## 常用操作

### 1. 生成 Prisma Client

```bash
pnpm db:generate
```

### 2. 推送 Schema (开发环境)

```bash
pnpm db:push
```

### 3. 创建迁移 (生产环境)

```bash
pnpm db:migrate
```

### 4. 填充测试数据

```bash
pnpm db:seed
```

### 5. 打开 Prisma Studio

```bash
pnpm db:studio
```

### 6. 重置数据库

```bash
pnpm db:push --force-reset
```

## 数据库连接

```bash
# Docker 容器
docker exec -it aiagent-postgres psql -U postgres aiagent

# 本地安装
psql -U postgres -d aiagent
```

## 常用 SQL

```sql
-- 查看所有表
\dt

-- 查看表结构
\d "User"

-- 查看数据
SELECT * FROM "User" LIMIT 10;

-- 统计记录数
SELECT COUNT(*) FROM "Message";
```

## Schema 修改流程

1. 编辑 `packages/database/prisma/schema.prisma`
2. 运行 `pnpm db:generate` 生成 Client
3. 运行 `pnpm db:push` 推送变更
4. 或运行 `pnpm db:migrate` 创建迁移

## 注意事项

- 修改 Schema 后必须重新生成 Client
- 生产环境使用 `db:migrate` 而非 `db:push`
- 删除字段前确认没有代码引用
- 添加非空字段需要设置默认值
