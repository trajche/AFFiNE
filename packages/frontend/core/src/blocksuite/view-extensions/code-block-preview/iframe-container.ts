export function linkIframe(iframe: HTMLIFrameElement, html: string) {
  // force reload iframe
  iframe.srcdoc = '';
  iframe.sandbox.add(
    'allow-pointer-lock',
    'allow-popups',
    'allow-forms',
    'allow-popups-to-escape-sandbox',
    'allow-downloads',
    'allow-scripts'
  );
  // Rendered locally. Without `allow-same-origin` the code in the preview can't
  // reach the app or its data.
  iframe.srcdoc = html;
}
