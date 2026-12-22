import {start} from './town.js';
window.setTimeout(function(){start().catch(function(err){console.error(err);window.cloudmasError();});},70);
