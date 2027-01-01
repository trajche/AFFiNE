export function getWorkerUrl(name: string) {
  return (
    // NOTE: worker can not use publicPath because it must obey the same-origin policy
    (environment.subPath || '/') +
    'js/' +
    `${name}-${BUILD_CONFIG.appVersion}.worker.js` +
    // the file name stays the same between builds of one version, so caches
    // would keep serving the old worker
    (BUILD_CONFIG.buildId ? `?v=${BUILD_CONFIG.buildId}` : '')
  );
}
