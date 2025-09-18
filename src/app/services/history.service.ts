// import { Injectable } from '@angular/core';
// import { fabric } from 'fabric';

// @Injectable({ providedIn: 'root' })
// export class HistoryService {
//   private canvas!: fabric.Canvas;
//   private undoStack: string[] = [];
//   private redoStack: string[] = [];
//   private isRecording = true;

//   init(canvas: fabric.Canvas) {
//     this.canvas = canvas;
//     this.undoStack = [];
//     this.redoStack = [];
//     this.isRecording = true;
//     this.saveState();
//   }

//   saveState() {
//     if (!this.isRecording) return;
//     this.undoStack.push(JSON.stringify(this.canvas.toJSON()));
//     this.redoStack = [];
//   }

//   undo() {
//     if (this.undoStack.length > 1) {
//       this.isRecording = false;
//       this.redoStack.push(this.undoStack.pop()!);
//       const state = this.undoStack[this.undoStack.length - 1];
//       this.canvas.loadFromJSON(state, () => {
//         this.canvas.renderAll();
//         this.isRecording = true;
//       });
//     }
//   }

//   redo() {
//     if (this.redoStack.length > 0) {
//       this.isRecording = false;
//       const state = this.redoStack.pop()!;
//       this.undoStack.push(state);
//       this.canvas.loadFromJSON(state, () => {
//         this.canvas.renderAll();
//         this.isRecording = true;
//       });
//     }
//   }
// }

import { Injectable } from '@angular/core';
import { fabric } from 'fabric';

@Injectable({ providedIn: 'root' })
export class HistoryService {
  private canvas!: fabric.Canvas;
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private isRecording = true;

  // batching support
  private batchDepth = 0;
  private _batchedChanged = false;

  // limit memory
  private maxStack = 100;

  init(canvas: fabric.Canvas) {
    this.canvas = canvas;
    this.undoStack = [];
    this.redoStack = [];
    this.isRecording = true;
    this.batchDepth = 0;
    this._batchedChanged = false;
    this.pushState(); // initial state
  }

  // internal push (always pushes immediately)
  private pushState() {
    if (!this.canvas) return;
    // include custom properties (adjust as needed)
    const json = JSON.stringify(
      this.canvas.toJSON(['dataRoom', 'dataFloor', 'buildingId'])
    );

    // avoid duplicate consecutive states
    if (
      this.undoStack.length &&
      this.undoStack[this.undoStack.length - 1] === json
    )
      return;

    this.undoStack.push(json);
    if (this.undoStack.length > this.maxStack) this.undoStack.shift();
    this.redoStack = [];
  }

  // public: used by canvas events or manual calls
  saveState() {
    if (!this.isRecording) return;

    if (this.batchDepth > 0) {
      // mark that something changed inside the batch, but don't push yet
      this._batchedChanged = true;
      return;
    }
    this.pushState();
  }

  // Batch API: group multiple internal changes into one undo step
  beginBatch() {
    this.batchDepth++;
  }
  endBatch() {
    if (this.batchDepth <= 0) return;
    this.batchDepth--;
    if (this.batchDepth === 0 && this._batchedChanged) {
      this._batchedChanged = false;
      this.pushState();
    }
  }

  // force immediate push
  pushNow() {
    const wasRecording = this.isRecording;
    this.isRecording = true;
    this.pushState();
    this.isRecording = wasRecording;
  }

  undo() {
    if (this.undoStack.length > 1 && this.canvas) {
      this.isRecording = false;
      this.redoStack.push(this.undoStack.pop()!); // move current to redo
      const state = this.undoStack[this.undoStack.length - 1];
      this.canvas.loadFromJSON(state, () => {
        this.canvas.renderAll();
        this.isRecording = true;
      });
    }
  }

  redo() {
    if (this.redoStack.length > 0 && this.canvas) {
      this.isRecording = false;
      const state = this.redoStack.pop()!;
      this.undoStack.push(state);
      this.canvas.loadFromJSON(state, () => {
        this.canvas.renderAll();
        this.isRecording = true;
      });
    }
  }

  // optional helpers
  clear() {
    this.undoStack = [];
    this.redoStack = [];
  }
}
