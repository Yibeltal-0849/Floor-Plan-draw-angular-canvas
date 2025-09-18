import { Injectable } from '@angular/core';
import { fabric } from 'fabric';

@Injectable({ providedIn: 'root' })
export class PlanStateService {
  private canvas!: fabric.Canvas;

  setCanvas(canvas: fabric.Canvas) {
    this.canvas = canvas;
  }

  getCanvas(): fabric.Canvas {
    return this.canvas;
  }

  saveAsJSON(): string {
    return JSON.stringify(this.canvas.toJSON());
  }

  loadFromJSON(json: string) {
    this.canvas.loadFromJSON(json, () => this.canvas.renderAll());
  }

  exportAsImage(type: 'png' | 'jpeg' = 'png'): string {
    return this.canvas.toDataURL({
      format: 'png', // or 'jpeg'
      multiplier: 1, // required in v5+
    });
  }
}
