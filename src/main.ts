import './style.css';
import { mountBoard } from './ui/boardView';

const root = document.querySelector<HTMLElement>('#app');
if (!root) {
  throw new Error('Missing #app element');
}

mountBoard(root);
