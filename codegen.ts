import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: 'src/schema.ts',
  generates: {
    'src/generated/graphql.ts': {
      plugins: [
        {
          add: {
            content: "import { User as PrismaUser } from '@prisma/client';"
          }
        },
        'typescript',
        'typescript-resolvers'
      ],
      config: {
        contextType: '../context#Context',
        mappers: {
          User: 'Partial<PrismaUser>'
        },
        useIndexSignature: true
        useIndexSignature: true,
        makeResolverTypeCallable: true
      }
    }
  },
  hooks: {
    afterOneFileWrite: [
      async (filePath, content) => {
        if (filePath.includes('graphql.ts')) {
          // Удалить дублирующийся импорт User без алиаса
          return content.replace(
            /import \{ User \} from '@prisma\/client';\n/g,
            ''
          );
        }
        return content;
      }
    ]
  }
};

export default config; 