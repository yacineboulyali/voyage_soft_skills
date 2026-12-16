import React from 'react';
import {createRoot} from 'react-dom/client';
import Portrait from '../src/views/Portrait';
const root=createRoot(document.getElementById('root'));
const voice={current:null};
const poses=['1','3','4','5',...[0,1,2,3].flatMap(a=>[1,2,3].map(b=>'actor'+a+b))];
const view=p=><Portrait key={p} pose={p} clip="a0-fr.wav" voice={voice}/>;
root.render(poses.map(view));
window.single=()=>root.render(view('1'));
