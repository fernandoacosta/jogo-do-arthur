// As sete brincadeiras, na ordem do mapa. Ninguém perde: errou, tenta de novo (e fica mais fácil).
import { parque } from './fases/parque.js';
import { futsal } from './fases/futsal.js';
import { judo } from './fases/judo.js';
import { muay } from './fases/muay.js';
import { padel } from './fases/padel.js';
import { festa } from './fases/festa.js';
import { corrida } from './fases/corrida.js';
export const FASES = [parque, futsal, judo, muay, padel, festa, corrida];
