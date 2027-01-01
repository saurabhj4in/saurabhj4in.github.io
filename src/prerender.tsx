// Renders the profile view to static HTML at build time, for crawlers and visitors without JavaScript.
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Profile from './pages/Profile';

export const render = () => renderToStaticMarkup(<StaticRouter location="/profile"><Profile /></StaticRouter>);
