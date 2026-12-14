#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/e290476bf40ceb4c4996da4476f48cf34e9ea4c055c526e1f24751fb11d3e491/contract';
import endContract from '../../snapshots/e290476bf40ceb4c4996da4476f48cf34e9ea4c055c526e1f24751fb11d3e491/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Authors',
        columns: [
          col('AuthorId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Biography', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('DateOfBirth', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('FirstName', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('LastName', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Nationality', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['AuthorId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'BookStock',
        columns: [
          col('BookId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Category', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Price', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('PublicationYear', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('Quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('Title', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['BookId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ComicBookAuthors',
        columns: [
          col('AuthorId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('BookId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['AuthorId', 'BookId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ComicBooks',
        columns: [
          col('BookId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Condition', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Format', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('ISBN', 'character varying(13)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 13 } },
          }),
          col('Language', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('PublicationDate', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('Publisher', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Status', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['ISBN'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'OrderItems',
        columns: [
          col('ISBN', 'character varying(13)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 13 } },
          }),
          col('OrderId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('UnitPrice', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
        ],
        constraints: [primaryKey(['OrderId', 'ISBN'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Orders',
        columns: [
          col('Date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('OrderId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('Price', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('Status', 'character varying(255)', {
            default: lit('New'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('UserId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['OrderId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'UserComicBooks',
        columns: [
          col('ISBN', 'character varying(13)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 13 } },
          }),
          col('UserId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['UserId', 'ISBN'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Users',
        columns: [
          col('Email', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('FirstName', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('LastName', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('MembershipStatus', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('PasswordHash', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('PhoneNumber', 'character varying(50)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('Role', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('UserId', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['UserId'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'OrderItems',
        constraint: 'OrderItems_ISBN_key',
        columns: ['ISBN'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'UserComicBooks',
        constraint: 'UserComicBooks_ISBN_key',
        columns: ['ISBN'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Users',
        constraint: 'Users_Email_key',
        columns: ['Email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ComicBookAuthors',
        index: 'ComicBookAuthors_AuthorId_idx_17a8b0ba',
        columns: ['AuthorId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ComicBookAuthors',
        index: 'ComicBookAuthors_BookId_idx_669d6ed3',
        columns: ['BookId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ComicBooks',
        index: 'ComicBooks_BookId_idx_669d6ed3',
        columns: ['BookId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OrderItems',
        index: 'OrderItems_OrderId_idx_9b4f6964',
        columns: ['OrderId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Orders',
        index: 'Orders_UserId_idx_d93b4f30',
        columns: ['UserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserComicBooks',
        index: 'UserComicBooks_UserId_idx_d93b4f30',
        columns: ['UserId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ComicBookAuthors',
        foreignKey: {
          name: 'ComicBookAuthors_AuthorId_fkey',
          columns: ['AuthorId'],
          references: { schema: 'public', table: 'Authors', columns: ['AuthorId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ComicBookAuthors',
        foreignKey: {
          name: 'ComicBookAuthors_BookId_fkey',
          columns: ['BookId'],
          references: { schema: 'public', table: 'BookStock', columns: ['BookId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ComicBooks',
        foreignKey: {
          name: 'ComicBooks_BookId_fkey',
          columns: ['BookId'],
          references: { schema: 'public', table: 'BookStock', columns: ['BookId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrderItems',
        foreignKey: {
          name: 'OrderItems_OrderId_fkey',
          columns: ['OrderId'],
          references: { schema: 'public', table: 'Orders', columns: ['OrderId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrderItems',
        foreignKey: {
          name: 'OrderItems_ISBN_fkey',
          columns: ['ISBN'],
          references: { schema: 'public', table: 'ComicBooks', columns: ['ISBN'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Orders',
        foreignKey: {
          name: 'Orders_UserId_fkey',
          columns: ['UserId'],
          references: { schema: 'public', table: 'Users', columns: ['UserId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserComicBooks',
        foreignKey: {
          name: 'UserComicBooks_UserId_fkey',
          columns: ['UserId'],
          references: { schema: 'public', table: 'Users', columns: ['UserId'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserComicBooks',
        foreignKey: {
          name: 'UserComicBooks_ISBN_fkey',
          columns: ['ISBN'],
          references: { schema: 'public', table: 'ComicBooks', columns: ['ISBN'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
