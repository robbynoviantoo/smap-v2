const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function component(name) {
  const source = fs.readFileSync(`src/components/assets/${name}.tsx`, 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const exports = {};
  const modules = {
    '@/hooks/useBodyScrollLock': { useBodyScrollLock() {} },
    '@/context/LanguageContext': { useTranslation: () => ({ t: key => key }) },
    '@/services/assetService': { assetService: {} },
    '@/components/common/Skeleton': { CardSkeleton: () => null },
    './AssetEmptyState': { default: () => null, __esModule: true },
  };
  vm.runInNewContext(code, { exports, require: name => modules[name] || require(name) });
  return exports.default;
}
const Grid = component('AssetGridView');
const Detail = component('AssetDetailModal');
const asset = { id: 1, name: 'Photo fixture', status: 'good', available_status: 'available' };
for (const [name, render] of [
  ['grid', value => renderToStaticMarkup(React.createElement(Grid, { assets: [value], isLoading: false }))],
  ['detail', value => renderToStaticMarkup(React.createElement(Detail, { asset: value, isOpen: true }))],
]) {
  test(`${name} displays canonical Laravel image_url`, () => {
    const html = render({ ...asset, image_url: 'https://api.example.test/storage/assets/new.png', photo_url: 'https://old.example.test/photo.png' });
    assert(html.includes('src="https://api.example.test/storage/assets/new.png"'));
    assert(!html.includes('src="https://old.example.test/photo.png"'));
  });
  test(`${name} retains compatibility with older photo_url payloads`, () => {
    assert(render({ ...asset, photo_url: 'https://old.example.test/photo.png' }).includes('src="https://old.example.test/photo.png"'));
  });
  test(`${name} does not render a broken photo when no image exists`, () => {
    assert(!render(asset).includes('alt="Photo fixture"'));
  });
}
