import {getCollection} from 'astro:content';
import manifest from '../assets/downloads-manifest.json';
import interfaces from '../assets/interfaces.json';
import {buildLibrary} from './library-model.js';
export async function getLibrary(){return buildLibrary(await getCollection('docs'),manifest,interfaces)}
