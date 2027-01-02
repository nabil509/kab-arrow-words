/**
 * This file is part of Kabyle Arrow Words Game. See COPYING.md for license details.
 *
 * @author    Nabil S. <nabil509 at gmail dot com>
 * @copyright nabil509
 * @license   http://www.gnu.org/licenses/gpl.html GNU General Public License (GPL v3)
 */

'use strict';

import { createRoot } from 'react-dom/client';
import Header from "./Component/Header";

import App from "./Component/App";
import GridEditor from "./Component/GridEditor";
import DATA from "./data";
import { t } from "./lang";

import './app.css';

var INDEX = DATA.length; // By default, open the last grid.

var hash = window.location.hash ? window.location.hash.substring(1) : -1;
if ((hash > 0) && (hash <= INDEX)) {
    INDEX = hash; // Load grid passed in hash.
}

INDEX--; // Real array index.

const root = createRoot(document.getElementById('container'));
const isEditor = window.location.search.indexOf('editor=1') !== -1;

document.title = t('app.title');
document.querySelector('.footer').textContent = '© ' + t('app.footerRights') + ' 2023-' + new Date().getFullYear() + ', nabil509';

document.getElementById('container').classList.toggle('editor-mode', isEditor);

root.render(isEditor ?
    <GridEditor /> :
    <App index={INDEX} data={DATA} />);

const header = createRoot(document.getElementById('header'));
header.render(isEditor ?
    <span><h3>{t('header.editorTitle')}</h3></span> :
    <Header index={INDEX} max={DATA.length - 1} />);
