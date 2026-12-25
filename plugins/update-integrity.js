#!/usr/bin/env node
/**
 * 重新计算并写入插件 manifest 的 integrity（sha384 SRI）。
 * 远程安装会校验 main.js，main.js 改动后必须执行本脚本，否则安装会被拒绝。
 *
 * 使用方法: node plugins/update-integrity.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const pluginsDir = __dirname;
const items = fs.readdirSync(pluginsDir, { withFileTypes: true });
let changed = 0;
let checked = 0;

for (const dir of items) {
    if (!dir.isDirectory() || dir.name.startsWith('.')) continue;
    const pluginPath = path.join(pluginsDir, dir.name);
    const manifestPath = path.join(pluginPath, 'manifest.json');
    const entryPath = path.join(pluginPath, 'main.js');
    if (!fs.existsSync(manifestPath) || !fs.existsSync(entryPath)) continue;

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    const integrity = 'sha384-' + crypto
        .createHash('sha384')
        .update(fs.readFileSync(entryPath))
        .digest('base64');

    checked++;
    if (manifest.integrity === integrity) {
        console.log(`= ${dir.name} ${integrity}`);
        continue;
    }
    manifest.integrity = integrity;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
    changed++;
    console.log(`✓ ${dir.name} ${integrity}`);
}

console.log(`\n已检查 ${checked} 个插件，更新 ${changed} 个 integrity。`);
