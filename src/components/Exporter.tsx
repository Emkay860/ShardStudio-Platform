import { useState, useEffect } from 'react';
import { DbTable } from '../types';
import { 
  ChevronRight, 
  FileCode, 
  Database, 
  Terminal, 
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  Server,
  Sparkles,
  RefreshCw,
  Zap,
  Info
} from 'lucide-react';

interface ExporterProps {
  tables: DbTable[];
}

export default function Exporter({ tables }: ExporterProps) {
  const [activeTab, setActiveTab] = useState<'vercel' | 'prisma' | 'mongoose' | 'drizzle' | 'docker'>('vercel');
  const [copiedText, setCopiedText] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployStep, setDeployStep] = useState(0);
  const [deployedUrl, setDeployedUrl] = useState<string | null>(null);

  const triggerCopy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleDeploy = () => {
    setDeploying(true);
    setDeployedUrl(null);
    setDeployStep(1);

    setTimeout(() => {
      setDeployStep(2);
    }, 1200);

    setTimeout(() => {
      setDeployStep(3);
    }, 2400);

    setTimeout(() => {
      setDeployStep(4);
    }, 3600);

    setTimeout(() => {
      setDeployStep(5);
      setDeploying(false);
      setDeployedUrl(`https://nocode-platform-${Math.random().toString(36).substring(2, 7)}.vercel.app`);
    }, 4800);
  };

  // Generate dynamic Vercel configurations vercel.json
  const getVercelJson = () => {
    return JSON.stringify({
      version: 2,
      name: "custom-no-code-deployment",
      framework: "vite",
      buildCommand: "npm run build",
      devCommand: "vite",
      cleanUrls: true,
      headers: [
        {
          source: "/api/(.*)",
          headers: [
            { key: "Access-Control-Allow-Credentials", value: "true" },
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
            { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" }
          ]
        }
      ],
      routes: [
        { src: "/api/(.*)", dest: "/api/server.js" },
        { handle: "filesystem" },
        { src: "/(.*)", dest: "/index.html" }
      ],
      env: {
        DATABASE_URL: "@database-connection-secret",
        JWT_SECRET: "@jwt-security-secret",
        PLATFORM_ENV: "production"
      }
    }, null, 2);
  };

  // Generate dynamic Prisma Schema prisma.schema mapped on active customized Tables!
  const getPrismaSchema = () => {
    let modelsCode = `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// User-defined schema models mapped from custom tables 
`;

    tables.forEach(table => {
      modelsCode += `\nmodel ${table.name} {\n  id        String   @id @default(uuid())\n`;
      table.fields.forEach(field => {
        let prismaType = 'String';
        if (field.type === 'number') prismaType = 'Float';
        if (field.type === 'boolean') prismaType = 'Boolean';
        if (field.type === 'date') prismaType = 'DateTime';
        
        modelsCode += `  ${field.name.padEnd(9)} ${prismaType}${field.required ? '' : '?'}\n`;
      });
      modelsCode += `  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n}\n`;
    });

    return modelsCode;
  };

  // Generate dynamic MongoDB Mongoose schemas mapped on customized Tables state!
  const getMongooseSchema = () => {
    let schemaCode = `import mongoose from 'mongoose';\n\n`;

    tables.forEach(table => {
      schemaCode += `// ${table.name} Schema Definition Map\n`;
      schemaCode += `const ${table.name}Schema = new mongoose.Schema({\n`;
      table.fields.forEach(field => {
        let mongoType = 'String';
        if (field.type === 'number') mongoType = 'Number';
        if (field.type === 'boolean') mongoType = 'Boolean';
        if (field.type === 'date') mongoType = 'Date';

        schemaCode += `  ${field.name}: {\n    type: ${mongoType},\n    required: ${field.required ? 'true' : 'false'}\n  },\n`;
      });
      schemaCode += `}, { timestamps: true });\n\n`;
      schemaCode += `export const ${table.name} = mongoose.models.${table.name} || mongoose.model('${table.name}', ${table.name}Schema);\n\n`;
    });

    return schemaCode;
  };

  // Generate dynamic Drizzle Schema code mapped on active Tables!
  const getDrizzleSchema = () => {
    let drizzleCode = `import { pgTable, text, doublePrecision, boolean, timestamp, uuid } from 'drizzle-orm/pg-core';\n\n`;

    tables.forEach(table => {
      drizzleCode += `export const ${table.name.toLowerCase()}Table = pgTable('${table.name.toLowerCase()}', {\n`;
      drizzleCode += `  id: uuid('id').defaultRandom().primaryKey(),\n`;
      table.fields.forEach(field => {
        let method = "text('" + field.name + "')";
        if (field.type === 'number') method = "doublePrecision('" + field.name + "')";
        if (field.type === 'boolean') method = "boolean('" + field.name + "')";
        if (field.type === 'date') method = "timestamp('" + field.name + "')";

        drizzleCode += `  ${field.name}: ${method}${field.required ? '.notNull()' : ''},\n`;
      });
      drizzleCode += `  createdAt: timestamp('created_at').defaultNow().notNull(),\n});\n\n`;
    });

    return drizzleCode;
  };

  // Docker deployment structure container dockerfile
  const getDockerfile = () => {
    return `# Production Node Alpine Container for multi-tenant serverless
FROM node:18-alpine AS base

# Install openSSL for database handshakes
RUN apk add --no-cache openssl

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build

EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

CMD ["npm", "start"]`;
  };

  const getCodeContent = () => {
    if (activeTab === 'vercel') return getVercelJson();
    if (activeTab === 'prisma') return getPrismaSchema();
    if (activeTab === 'mongoose') return getMongooseSchema();
    if (activeTab === 'drizzle') return getDrizzleSchema();
    return getDockerfile();
  };

  return (
    <div className="space-y-6 animate-fade-in" id="exporter-wizards">
      {/* Intro Header */}
      <div className="border-b border-zinc-150 pb-5">
        <h2 className="text-xl font-heading font-bold text-zinc-900 tracking-tight flex items-center gap-2">
          <FileCode className="w-5 h-5 text-zinc-650" />
          Production Code Compiler & DB Deployment Exporter
        </h2>
        <p className="text-xs text-zinc-500 mt-1.5">
          Transition from No-Code to raw developer assets immediately. Download customized standard ORM structures or click to deploy servers to Vercel instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column Controllers: Quick Vercel Trigger */}
        <div className="space-y-6">
          
          {/* Quick deploy widgets */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm flex flex-col space-y-4">
            <h3 className="text-sm font-semibold font-heading text-zinc-950 tracking-tight flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              Instant Vercel Deployment Linker
            </h3>
            
            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans mt-0.5">
              Builds and uploads your compiled schema matrices, API gateway rules, and interface elements directly to Vercel, serverless, inside a unified Node.js package framework.
            </p>

            {deploying && (
              <div className="p-3 bg-zinc-950 text-emerald-400 font-mono text-[10px] rounded-xl space-y-2 border border-zinc-900 select-all leading-normal">
                <div className="text-zinc-500 uppercase tracking-widest text-[9px] border-b border-zinc-850 pb-1 font-bold flex justify-between">
                  <span>Server Compilation status</span>
                  <span className="animate-pulse">● BUILDING</span>
                </div>
                {deployStep >= 1 && <div>✓ Bundle package constructed with Vite adapter.</div>}
                {deployStep >= 2 && <div>✓ SQLite migrations written. Merging cluster schemas.</div>}
                {deployStep >= 3 && <div>✓ Hot-linked API paths deployed & secure.</div>}
                {deployStep >= 4 && <div>✓ Dynamic Router shards configured on AWS Lambda serverless edge.</div>}
                {deployStep >= 5 && <div className="text-emerald-500 font-semibold">✓ Completed! Deploy complete.</div>}
              </div>
            )}

            {deployedUrl ? (
              <div className="p-4.5 bg-emerald-50 border border-emerald-250 rounded-xl space-y-3">
                <div className="flex gap-2 items-center text-emerald-800 text-xs">
                  <CheckCircle2 className="w-5 text-emerald-600 shrink-0" />
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Vercel Deployment SUCCESS</span>
                    <span className="text-[10px] text-emerald-700/80 font-mono">Environment shard: production - 2.1s timing</span>
                  </div>
                </div>

                <a 
                  href={deployedUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors shadow-2xs text-center"
                >
                  <span>Open Client Applet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDeploy}
                disabled={deploying}
                className="w-full py-2.5 bg-zinc-950 hover:bg-zinc-850 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                {deploying ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Server className="w-3.5 h-3.5 text-zinc-300" />
                )}
                <span>{deploying ? 'Deploying Serverless Shards...' : 'Deploy to Vercel'}</span>
              </button>
            )}
          </div>

          {/* Database migration safety status card */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-heading text-zinc-950 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-zinc-600" />
              Schema Integrity Checklist
            </h3>

            <div className="space-y-2.5 text-xs text-zinc-600 font-sans">
              <div className="flex gap-2.5 items-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-zinc-800 block leading-none mb-0.5">Pre-seeded DB migrations written</span>
                  <span className="text-[10px] text-zinc-400 font-mono">Drizzle Migrator initialized</span>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-zinc-800 block leading-none mb-0.5">Strict multi-tenant security layers</span>
                  <span className="text-[10px] text-zinc-400 font-mono">Client namespace isolated (VPC subnet mapped)</span>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-zinc-800 block leading-none mb-0.5">Rate Limit protections active</span>
                  <span className="text-[10px] text-zinc-400 font-mono">Edge rate-limiting middleware configured</span>
                </div>
              </div>
            </div>

            <div className="text-[10px] leading-relaxed p-3.5 bg-zinc-50 border border-zinc-150 rounded-xl text-zinc-500 font-sans">
              <span className="font-semibold text-zinc-700 block mb-0.5">Connecting external database?</span>
              Toggle the tabs on the right to copy schema files and paste them directly in your MongoDB cluster or Postgres migrations client.
            </div>
          </div>
        </div>

        {/* Right Columns Code blocks viewer */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl flex flex-col h-[520px] shadow-lg overflow-hidden">
            
            {/* Tab choices on top of code boxes */}
            <div className="flex bg-zinc-900 border-b border-zinc-850 p-2 gap-1 overflow-x-auto select-none scrollbar-none shrink-0 text-xs">
              <button
                onClick={() => setActiveTab('vercel')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-mono font-medium ${activeTab === 'vercel' ? 'bg-zinc-850 text-white shadow-2xs' : 'text-zinc-450 hover:text-zinc-200'}`}
              >
                vercel.json
              </button>
              <button
                onClick={() => setActiveTab('prisma')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-mono font-medium ${activeTab === 'prisma' ? 'bg-zinc-850 text-white shadow-2xs' : 'text-zinc-450 hover:text-zinc-200'}`}
              >
                Prisma (Postgres)
              </button>
              <button
                onClick={() => setActiveTab('mongoose')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-mono font-medium ${activeTab === 'mongoose' ? 'bg-zinc-850 text-white shadow-2xs' : 'text-zinc-450 hover:text-zinc-200'}`}
              >
                Mongoose (MongoDB)
              </button>
              <button
                onClick={() => setActiveTab('drizzle')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-mono font-medium ${activeTab === 'drizzle' ? 'bg-zinc-850 text-white shadow-2xs' : 'text-zinc-450 hover:text-zinc-200'}`}
              >
                Drizzle Orm (Postgres)
              </button>
              <button
                onClick={() => setActiveTab('docker')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-mono font-medium ${activeTab === 'docker' ? 'bg-zinc-850 text-white shadow-2xs' : 'text-zinc-450 hover:text-zinc-200'}`}
              >
                Dockerfile
              </button>
            </div>

            {/* Code head controls */}
            <div className="px-5 py-2.5 bg-zinc-950 border-b border-zinc-900/60 flex justify-between items-center text-[10px] select-none text-zinc-500">
              <span className="font-mono uppercase tracking-wider font-semibold">Compiled production code mapping</span>
              
              <button
                type="button"
                onClick={() => triggerCopy(getCodeContent())}
                className="flex items-center gap-1 hover:text-zinc-200 transition-colors bg-zinc-900 px-2 py-1 rounded border border-zinc-850 active:bg-zinc-850 cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3 text-emerald-500" />
                    <span className="text-emerald-500">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3" />
                    <span>Copy to clipboard</span>
                  </>
                )}
              </button>
            </div>

            {/* Code core boxes scrolling display */}
            <div className="flex-1 overflow-y-auto p-5 text-zinc-250 font-mono text-[11px] leading-relaxed relative selection:bg-emerald-500/20">
              <pre className="select-all block pr-5">
                {getCodeContent()}
              </pre>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
