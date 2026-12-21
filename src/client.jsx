import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {createView} from './main.jsx';
const View=createView(JSON.parse(document.getElementById('mc-page').textContent));
hydrateRoot(document.getElementById('root'),<View/>);
