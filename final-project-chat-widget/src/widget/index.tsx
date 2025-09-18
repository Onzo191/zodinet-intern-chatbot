import { hydrateRoot } from 'react-dom/client';
import { WidgetContainer } from './components/widget-container';
import './styles/style.css';

function initializeWidget() {
  if (document.readyState !== 'loading') {
    onReady();
  } else {
    document.addEventListener('DOMContentLoaded', onReady);
  }
}

async function onReady() {
  const clientKey = getClientKey();

  const element = document.createElement('div');
  const shadow = element.attachShadow({ mode: 'open' });
  const shadowRoot = document.createElement('div');
  shadowRoot.id = 'widget-root';

  // Hide the widget initially
  shadowRoot.style.visibility = 'hidden';
  shadowRoot.style.opacity = '0';

  const component = <WidgetContainer clientKey={clientKey} />;

  shadow.appendChild(shadowRoot);
  document.body.appendChild(element);

  // Wait for CSS to load, then show the widget
  await injectStyle(shadowRoot, clientKey);

  // Show the widget with smooth transition
  shadowRoot.style.transition = 'opacity 0.3s ease-in-out';
  shadowRoot.style.visibility = 'visible';
  shadowRoot.style.opacity = '1';

  hydrateRoot(shadowRoot, component);
}

function getCSSUrlFromStorage() {
  const url = localStorage.getItem('widget-custom-css-url');
  if (url == '' || url === null) return undefined;
  return url;
}

function putCSSUrlintoStorage(url: string) {
  localStorage.setItem('widget-custom-css-url', url);
}

const isInConversation = () => {
  const currentStorage = localStorage.getItem('chat-widget-storage');
  if (!currentStorage) {
    return false;
  }
  const conversationId =
    JSON.parse(currentStorage)?.state.currentConversationId;
  if (conversationId != '') return true;
  return false;
};

async function fetchCSSUrl(siteId: string) {
  const overrideCSS = await fetch(
    `${process.env.VITE_SERVER_URL}/s3/preview?key=css/${siteId}-chatbot-appearance.css`,
    {
      method: 'GET',
    },
  );

  if (overrideCSS.ok) {
    const response = await overrideCSS.json();

    if (response.data?.url && response.statusCode === 200) {
      return response.data.url;
    }
  }
  return null;
}

async function injectStyle(shadowRoot: HTMLElement, siteId: string) {
  const fileName = process.env.WIDGET_NAME || 'widget';
  const defaultCssUrl = process.env.VITE_WIDGET_CSS_URL || `./${fileName}.css`;
  if (!isInConversation()) {
    const url = await fetchCSSUrl(siteId);
    if (url) {
      putCSSUrlintoStorage(url);
    } else {
      localStorage.removeItem('widget-custom-css-url');
    }
  }
  const availableCssUrls = [defaultCssUrl];
  const customCssUrl = getCSSUrlFromStorage();
  if (customCssUrl && customCssUrl != '') {
    availableCssUrls.push(customCssUrl);
  }

  // Prepare CSS URLs to load
  const promises: Promise<string>[] = availableCssUrls.map((url) => {
    return Promise.resolve(url);
  });
  // Wait for all CSS URLs and inject them at once
  try {
    const cssUrls = await Promise.all(promises);

    // Create promises for CSS loading
    const loadPromises = cssUrls.map((url) => {
      return new Promise<void>((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;

        link.onload = () => resolve();
        link.onerror = () => reject(new Error(`Failed to load CSS: ${url}`));

        shadowRoot.appendChild(link);
      });
    });

    // Wait for all CSS files to actually load
    await Promise.all(loadPromises);
    console.log('All CSS files loaded successfully');
  } catch (error) {
    console.error('Error loading CSS:', error);
    // Show widget anyway after timeout to prevent permanent hiding
    setTimeout(() => {
      shadowRoot.style.visibility = 'visible';
      shadowRoot.style.opacity = '1';
    }, 1000);
  }

  console.log('test 2:', process.env.VITE_WIDGET_CSS_URL);
}

function getClientKey() {
  const script = document.currentScript as HTMLScriptElement;
  const clientKey = script?.getAttribute('data-client-key');

  if (!clientKey) {
    throw new Error('Missing data-client-key attribute');
  }

  return clientKey;
}

initializeWidget();
