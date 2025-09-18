// import { Component } from '@angular/core';
// import { PlanStateService } from '../services/plan-state.service';
// import { HistoryService } from '../services/history.service';
// import * as fabric from 'fabric';

// @Component({
//   selector: 'app-toolbar',
//   templateUrl: './toolbar.component.html',
// })
// export class ToolbarComponent {
//   private clipboard: any = null;

//   constructor(
//     private planState: PlanStateService,
//     private history: HistoryService
//   ) {}

//   // drawWall() {
//   //   const canvas = this.planState.getCanvas();
//   //   let isDrawing = false;
//   //   let line: fabric.fabric.Line; // <-- Use fabric.fabric.Line

//   //   const startDrawing = (opt: fabric.TEvent) => {
//   //     isDrawing = true;
//   //     const pointer = canvas.getPointer(opt.e);
//   //     line = new fabric.fabric.Line(
//   //       [pointer.x, pointer.y, pointer.x, pointer.y],
//   //       {
//   //         stroke: 'black',
//   //         strokeWidth: 4,
//   //         selectable: true,
//   //       }
//   //     );
//   //     canvas.add(line);
//   //   };

//   //   const draw = (opt: fabric.TEvent) => {
//   //     if (!isDrawing) return;
//   //     const pointer = canvas.getPointer(opt.e);
//   //     line.set({ x2: pointer.x, y2: pointer.y });
//   //     canvas.renderAll();
//   //   };

//   //   const stopDrawing = () => {
//   //     isDrawing = false;
//   //     canvas.off('mouse:down', startDrawing);
//   //     canvas.off('mouse:move', draw);
//   //     canvas.off('mouse:up', stopDrawing);
//   //   };

//   //   canvas.on('mouse:down', startDrawing);
//   //   canvas.on('mouse:move', draw);
//   //   canvas.on('mouse:up', stopDrawing);
//   // }

//   drawWall() {
//     const canvas = this.planState.getCanvas();
//     let points: { x: number; y: number }[] = [];
//     let tempLine: fabric.fabric.Line | null = null;
//     let isDrawing = false;

//     // On mouse down, add a point and draw a segment
//     const addWallPoint = (opt: fabric.TEvent) => {
//       const pointer = canvas.getPointer(opt.e);
//       if (!isDrawing) {
//         points = [{ x: pointer.x, y: pointer.y }];
//         isDrawing = true;
//       } else {
//         points.push({ x: pointer.x, y: pointer.y });
//       }
//       // Draw a line from previous point to current
//       if (points.length > 1) {
//         const prev = points[points.length - 2];
//         const curr = points[points.length - 1];
//         const seg = new fabric.fabric.Line([prev.x, prev.y, curr.x, curr.y], {
//           stroke: 'black',
//           strokeWidth: 4,
//           selectable: true,
//         });
//         canvas.add(seg);
//       }
//       // Draw a temp line to follow the mouse
//       if (tempLine) canvas.remove(tempLine);
//       tempLine = new fabric.fabric.Line(
//         [pointer.x, pointer.y, pointer.x, pointer.y],
//         {
//           stroke: 'black',
//           strokeWidth: 4,
//           selectable: false,
//           evented: false,
//           strokeDashArray: [6, 6],
//         }
//       );
//       canvas.add(tempLine);

//       canvas.on('mouse:move', updateTempLine);
//     };

//     // Update the temp line to follow the mouse
//     const updateTempLine = (opt: fabric.TEvent) => {
//       if (!isDrawing || !tempLine) return;
//       const pointer = canvas.getPointer(opt.e);
//       const lastPt = points[points.length - 1];
//       tempLine.set({
//         x1: lastPt.x,
//         y1: lastPt.y,
//         x2: pointer.x,
//         y2: pointer.y,
//       });
//       canvas.renderAll();
//     };

//     // On double click, finish the wall drawing
//     const finishWall = () => {
//       if (tempLine) {
//         canvas.remove(tempLine);
//         tempLine = null;
//       }
//       isDrawing = false;
//       points = [];
//       canvas.off('mouse:down', addWallPoint);
//       canvas.off('mouse:move', updateTempLine);
//       canvas.off('mouse:dblclick', finishWall);
//     };

//     canvas.on('mouse:down', addWallPoint);
//     canvas.on('mouse:dblclick', finishWall);
//   }

//   drawRoom() {
//     const canvas = this.planState.getCanvas();
//     let points: { x: number; y: number }[] = [];
//     let tempLine: fabric.fabric.Line | null = null;
//     let isDrawing = false;

//     // Start room drawing on first click
//     const startRoom = (opt: fabric.TEvent) => {
//       const pointer = canvas.getPointer(opt.e);
//       if (!isDrawing) {
//         points = [{ x: pointer.x, y: pointer.y }];
//         isDrawing = true;
//       } else {
//         points.push({ x: pointer.x, y: pointer.y });
//       }
//       // Draw a line from previous point to current
//       if (points.length > 1) {
//         const prev = points[points.length - 2];
//         const curr = points[points.length - 1];
//         const newLine = new fabric.fabric.Line(
//           [prev.x, prev.y, curr.x, curr.y],
//           {
//             stroke: '#1976d2',
//             strokeWidth: 2,
//             selectable: false,
//             evented: false,
//           }
//         );
//         canvas.add(newLine);
//       }
//       // Draw a temp line to follow the mouse
//       if (tempLine) canvas.remove(tempLine);
//       tempLine = new fabric.fabric.Line(
//         [pointer.x, pointer.y, pointer.x, pointer.y],
//         {
//           stroke: '#1976d2',
//           strokeWidth: 2,
//           selectable: false,
//           evented: false,
//           strokeDashArray: [5, 5],
//         }
//       );
//       canvas.add(tempLine);

//       canvas.on('mouse:move', moveTempLine);
//     };

//     // Update the temp line to follow the mouse
//     const moveTempLine = (opt: fabric.TEvent) => {
//       if (!isDrawing || !tempLine) return;
//       const pointer = canvas.getPointer(opt.e);
//       const lastPt = points[points.length - 1];
//       tempLine.set({
//         x1: lastPt.x,
//         y1: lastPt.y,
//         x2: pointer.x,
//         y2: pointer.y,
//       });
//       canvas.renderAll();
//     };

//     // Finish the room on double click
//     const finishRoom = () => {
//       if (points.length > 2) {
//         // Remove temp line
//         if (tempLine) {
//           canvas.remove(tempLine);
//           tempLine = null;
//         }
//         // Draw the polygon
//         const polygon = new fabric.fabric.Polygon(points, {
//           fill: 'rgba(33, 150, 243, 0.1)',
//           stroke: '#1976d2',
//           strokeWidth: 2,
//           selectable: true,
//         });
//         canvas.add(polygon);
//       }
//       // Clean up
//       isDrawing = false;
//       points = [];
//       canvas.off('mouse:down', startRoom);
//       canvas.off('mouse:dblclick', finishRoom);
//       canvas.off('mouse:move', moveTempLine);
//     };

//     // Start listening for drawing events
//     canvas.on('mouse:down', startRoom);
//     canvas.on('mouse:dblclick', finishRoom);
//   }

//   addFurniture(img: string) {
//     const canvas = this.planState.getCanvas();
//     fabric.Image.fromURL('assets/' + img).then((imgObj) => {
//       imgObj.set({ left: 100, top: 100, scaleX: 0.5, scaleY: 0.5 });
//       canvas.add(imgObj);
//     });
//   }

//   deleteSelected() {
//     const canvas = this.planState.getCanvas();
//     canvas.getActiveObjects().forEach((obj) => canvas.remove(obj));
//     canvas.discardActiveObject();
//     canvas.renderAll(); // <--- Separate statement
//   }

//   //   clipboard: fabric.Object | null = null;

//   async copy() {
//     const canvas = this.planState.getCanvas();
//     const activeObject = canvas.getActiveObject();
//     if (activeObject) {
//       this.clipboard = await activeObject.clone();
//     }
//   }

//   async paste() {
//     if (!this.clipboard) return;
//     const canvas = this.planState.getCanvas();
//     const clonedObj = await this.clipboard.clone();
//     clonedObj.set({
//       left: (clonedObj.left ?? 0) + 20,
//       top: (clonedObj.top ?? 0) + 20,
//     });
//     canvas.add(clonedObj);
//     canvas.setActiveObject(clonedObj);
//     canvas.requestRenderAll();
//   }

//   rotate() {
//     const canvas = this.planState.getCanvas();
//     const obj = canvas.getActiveObject();
//     if (obj) {
//       obj.rotate((obj.angle ?? 0) + 45);
//       canvas.requestRenderAll();
//     }
//   }

//   undo() {
//     this.history.undo();
//   }
//   redo() {
//     this.history.redo();
//   }

//   exportImage() {
//     const url = this.planState.exportAsImage();
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = 'floorplan.png';
//     link.click();
//   }

//   saveJSON() {
//     const json = this.planState.saveAsJSON();
//     localStorage.setItem('roomsketcher_plan', json);
//     alert('Plan saved!');
//   }

//   loadJSON() {
//     const json = localStorage.getItem('roomsketcher_plan');
//     if (json) this.planState.loadFromJSON(json);
//   }
// }
