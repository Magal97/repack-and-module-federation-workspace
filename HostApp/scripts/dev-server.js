#!/usr/bin/env node

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

/**
 * Servidor de desenvolvimento para simular o S3 localmente
 * Serve os microfrontends e manifests para desenvolvimento
 */

class DevServer {
  constructor() {
    this.app = express();
    this.port = process.env.DEV_SERVER_PORT || 9000;
    this.buildDir = path.join(__dirname, '../build/generated');
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    // CORS para permitir requisições do app
    this.app.use(
      cors({
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      }),
    );

    // Parse JSON
    this.app.use(express.json());

    // Logs de requisições
    this.app.use((req, res, next) => {
      console.log(`📡 ${req.method} ${req.path}`);
      next();
    });
  }

  setupRoutes() {
    // Servir arquivos estáticos do build
    this.app.use('/static', express.static(this.buildDir));

    // Endpoint para manifests
    this.app.get('/:microfrontend/manifest.json', (req, res) => {
      const {microfrontend} = req.params;
      const manifest = this.generateManifest(microfrontend);

      res.json(manifest);
    });

    // Endpoint para bundles de microfrontends
    //'/:microfrontend/:version'
    this.app.get('/:microfrontend', (req, res) => {
      const {microfrontend} = req.params;
      const filePath = path.join(this.buildDir, microfrontend);

      console.log({filePath});

      if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
      } else {
        // Fallback para arquivos locais de desenvolvimento
        const fallbackPath = path.join(
          this.buildDir,
          `${microfrontend}.chunk.bundle`,
        );
        if (fs.existsSync(fallbackPath)) {
          res.sendFile(fallbackPath);
        } else {
          res.status(404).json({error: 'Microfrontend não encontrado'});
        }
      }
    });

    // Endpoint direto para bundles (desenvolvimento)
    /* this.app.get('/:microfrontend.bundle.js', (req, res) => {
      const {microfrontend} = req.params;

      // Simular bundle JavaScript para desenvolvimento
      const mockBundle = this.generateMockBundle(microfrontend);

      res.setHeader('Content-Type', 'application/javascript');
      res.send(mockBundle);
    }); */

    // Endpoint de status
    this.app.get('/status', (req, res) => {
      res.json({
        status: 'running',
        port: this.port,
        microfrontends: this.getAvailableMicrofrontends(),
        timestamp: new Date().toISOString(),
      });
    });

    // Endpoint para listar microfrontends disponíveis
    this.app.get('/microfrontends', (req, res) => {
      const microfrontends = this.getAvailableMicrofrontends();
      res.json({microfrontends});
    });

    // Fallback 404
    this.app.use((req, res) => {
      res.status(404).json({
        error: 'Endpoint não encontrado',
        path: req.path,
        availableEndpoints: [
          'GET /:microfrontend/manifest.json',
          'GET /:microfrontend/:version/:file',
          'GET /:microfrontend.bundle.js',
          'GET /status',
          'GET /microfrontends',
        ],
      });
    });
  }

  generateManifest(microfrontendName) {
    const baseUrl = `http://localhost:${this.port}`;

    return {
      name: microfrontendName,
      versions: [
        {
          name: microfrontendName,
          version: '1.0.0-dev',
          url: `${baseUrl}/${microfrontendName}.bundle.js`,
          releaseDate: new Date().toISOString(),
          isActive: true,
          checksum: 'dev-checksum',
          metadata: {
            description: `Versão de desenvolvimento do ${microfrontendName}`,
            author: 'Dev Team',
            environment: 'development',
            buildDate: new Date().toISOString(),
          },
        },
      ],
    };
  }

  generateMockBundle(microfrontendName) {
    // Gerar um bundle JavaScript mock que exporta o componente local
    return `
// Mock bundle para ${microfrontendName} - Desenvolvimento
console.log('📦 Carregando ${microfrontendName} (desenvolvimento)');

// Simular carregamento assíncrono
const loadComponent = async () => {
  // Em desenvolvimento, retorna o componente local
  const component = require('../src/microfrontends/${
    microfrontendName.charAt(0).toUpperCase() + microfrontendName.slice(1)
  }').default;
  return { default: component };
};

// Exportar para o sistema de módulos federados
if (typeof module !== 'undefined' && module.exports) {
  module.exports = loadComponent();
} else if (typeof window !== 'undefined') {
  window['${microfrontendName}'] = loadComponent();
}
    `.trim();
  }

  getAvailableMicrofrontends() {
    const microfrontendsDir = path.join(__dirname, '../src/microfrontends');

    if (!fs.existsSync(microfrontendsDir)) {
      return [];
    }

    return fs
      .readdirSync(microfrontendsDir)
      .filter(item => {
        const itemPath = path.join(microfrontendsDir, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .map(name => ({
        name: name.toLowerCase(),
        displayName: name,
        developmentUrl: `http://localhost:${
          this.port
        }/${name.toLowerCase()}.bundle.js`,
        manifestUrl: `http://localhost:${
          this.port
        }/${name.toLowerCase()}/manifest.json`,
      }));
  }

  start() {
    this.app.listen(this.port, () => {
      console.log(`
🚀 Servidor de desenvolvimento iniciado!

📍 URL: http://localhost:${this.port}
📦 Microfrontends disponíveis:
${this.getAvailableMicrofrontends()
  .map(mf => `   • ${mf.displayName}: ${mf.developmentUrl}`)
  .join('\n')}

📋 Endpoints úteis:
   • Status: http://localhost:${this.port}/status
   • Lista: http://localhost:${this.port}/microfrontends

🔧 Para parar o servidor: Ctrl+C
      `);
    });
  }
}

// Iniciar servidor se executado diretamente
if (require.main === module) {
  const server = new DevServer();
  server.start();
}

module.exports = DevServer;
