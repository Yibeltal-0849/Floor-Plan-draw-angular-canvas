// import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
// import { fabric } from 'fabric';
// import { PlanStateService } from '../services/plan-state.service';
// import { HistoryService } from '../services/history.service';

// @Component({
//   selector: 'app-canvas',
//   templateUrl: './canvas.component.html',
//   styleUrls: ['./canvas.component.css'],
// })
// export class CanvasComponent implements AfterViewInit {
//   @ViewChild('fabricCanvas', { static: true })
//   fabricCanvas!: ElementRef<HTMLCanvasElement>;
//   canvas!: fabric.Canvas;
//   private clipboard: any = null;

//   currentBuilding: fabric.Object | null = null;
//   currentFloors: number = 0;

//   constructor(
//     private planState: PlanStateService,
//     private history: HistoryService
//   ) {}

//   ngAfterViewInit() {
//     // Register custom properties for serialization , this is used to identify room and floor labels
//     (fabric.Text.prototype as any).toObject = (function (toObject) {
//       return function (this: any, properties: any[] = []) {
//         return toObject.call(
//           this,
//           (properties || []).concat(['dataRoom', 'dataFloor'])
//         );
//       };
//     })((fabric.Text.prototype as any).toObject);

//     this.canvas = new fabric.Canvas(this.fabricCanvas.nativeElement, {
//       backgroundColor: '#f5f5f5',
//       selection: true,
//     });
//     this.planState.setCanvas(this.canvas);
//     this.history.init(this.canvas);

//     this.canvas.on('object:added', () => this.history.saveState());
//     this.canvas.on('object:modified', () => this.history.saveState());
//     this.canvas.on('object:removed', () => this.history.saveState());
//   }

//   addShape(data: any) {
//     debugger;
//     // Remove previous shapes/floors/rooms
//     // this.canvas.clear();
//     this.currentBuilding = null;
//     this.currentFloors = 0;

//     let shape: fabric.Object | null = null;
//     if (data.shape === 'Rectangle') {
//       shape = new fabric.Rect({
//         left: 100,
//         top: 100,
//         width: 250,
//         height: 140,
//         fill: '#b3d9ff',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     } else if (data.shape === 'Triangle') {
//       shape = new fabric.Triangle({
//         left: 120,
//         top: 120,
//         width: 200,
//         height: 160,
//         fill: '#ffe0b3',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     } else if (data.shape === 'Polygon') {
//       const sides = data.sides || 5;
//       const radius = 90;
//       const points = [];
//       for (let i = 0; i < sides; i++) {
//         const angle = (i / sides) * 2 * Math.PI;
//         points.push({
//           x: 250 + radius * Math.cos(angle),
//           y: 200 + radius * Math.sin(angle),
//         });
//       }
//       shape = new fabric.Polygon(points, {
//         fill: '#c3f7c0',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     }
//     if (shape) {
//       this.canvas.add(shape);
//       this.canvas.setActiveObject(shape);
//       this.currentBuilding = shape;
//       this.canvas.requestRenderAll();
//     }
//   }

//   divideShape(data: any) {
//     // Remove all previous labels before adding new ones
//     const objectsToRemove = this.canvas
//       .getObjects()
//       .filter((obj) => obj.type === 'text');
//     // objectsToRemove.forEach((obj) => this.canvas.remove(obj));

//     if (!this.currentBuilding) return;

//     // Get building geometry
//     const obj = this.currentBuilding;
//     const left = obj.left ?? 100;
//     const top = obj.top ?? 100;
//     const width = ('width' in obj ? obj.width : 200) * (obj.scaleX ?? 1);
//     const height = ('height' in obj ? obj.height : 120) * (obj.scaleY ?? 1);

//     if (data.type === 'floors') {
//       this.currentFloors = data.count;
//       for (let i = 0; i < data.count; i++) {
//         // Draw floor separator lines (skip for first floor)
//         if (i > 0) {
//           const y = top + (height * i) / data.count;
//           const line = new fabric.Line([left, y, left + width, y], {
//             stroke: 'red',
//             selectable: false,
//             evented: false,
//           });
//           this.canvas.add(line);
//         }
//         // Add floor label
//         const floorLabel = new fabric.Text(`Floor ${i + 1}`, {
//           left: left + 5,
//           top: top + (height * i) / data.count + 5,
//           fontSize: 16,
//           fill: '#333',
//           selectable: true,
//           evented: true,
//           fontWeight: 'bold',
//           originX: 'left',
//           originY: 'top',
//         });
//         this.canvas.add(floorLabel);
//       }
//       this.canvas.requestRenderAll();
//     } else if (data.type === 'rooms') {
//       if (!data.floor || !data.rooms) return;
//       if (!this.currentFloors || data.floor > this.currentFloors) return;

//       const floorHeight = height / this.currentFloors;
//       const yStart = top + floorHeight * (data.floor - 1);
//       const yEnd = yStart + floorHeight;

//       for (let i = 1; i < data.rooms; i++) {
//         const x = left + (width * i) / data.rooms;
//         const line = new fabric.Line([x, yStart, x, yEnd], {
//           stroke: 'blue',
//           selectable: false,
//           evented: false,
//         });
//         this.canvas.add(line);
//       }
//       // Add room labels with clear custom data properties
//       for (let i = 0; i < data.rooms; i++) {
//         const roomLabel = new fabric.Text(`Room ${i + 1}`, {
//           left: left + (width * i) / data.rooms + 5,
//           top: yStart + 27,
//           fontSize: 14,
//           fill: '#333',
//           selectable: true,
//           evented: true,
//           originX: 'left',
//           originY: 'top',
//         });
//         // Attach custom metadata
//         (roomLabel as any).dataRoom = i + 1;
//         (roomLabel as any).dataFloor = data.floor;
//         this.canvas.add(roomLabel);
//       }
//       this.canvas.requestRenderAll();
//     }
//   }

//   exportToJSON() {
//     const json = this.canvas.toJSON();
//     const blob = new Blob([JSON.stringify(json)], { type: 'application/json' });
//     const url = URL.createObjectURL(blob);

//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'canvas.json';
//     a.click();

//     URL.revokeObjectURL(url);
//   }

//   importFromJSON(json: string) {
//     this.canvas.loadFromJSON(json, () => {
//       this.canvas.renderAll();
//       // Optionally, set currentBuilding after loading if you want
//       // this.currentBuilding = this.canvas.getObjects()[0] || null;
//     });
//   }

//   onFileSelected(event: any) {
//     const file = event.target.files[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       const json = e.target?.result as string;
//       this.importFromJSON(json);
//     };
//     reader.readAsText(file);
//   }
//   deleteSelected() {
//     const canvas = this.planState.getCanvas();
//     canvas.getActiveObjects().forEach((obj) => canvas.remove(obj));
//     canvas.discardActiveObject();
//     canvas.renderAll(); // <--- Separate statement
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

//   async copy() {
//     // debugger;
//     const canvas = this.planState.getCanvas();
//     const activeObject = canvas.getActiveObject();

//     if (!activeObject) return;

//     // Support for multi-selection (active selection)
//     if (activeObject.type === 'activeSelection') {
//       // Clone all selected objects as a group
//       this.clipboard = await new Promise<fabric.ActiveSelection>((resolve) => {
//         (activeObject as fabric.ActiveSelection).clone(
//           (cloned: fabric.ActiveSelection) => {
//             resolve(cloned);
//           }
//         );
//       });
//     } else {
//       // Single object
//       this.clipboard = await new Promise<fabric.Object>((resolve) => {
//         (activeObject as fabric.Object).clone((cloned: fabric.Object) => {
//           resolve(cloned);
//         });
//       });
//     }
//   }

//   async paste() {
//     // debugger;
//     if (!this.clipboard) return;
//     const canvas = this.planState.getCanvas();

//     // Clone the clipboard object (could be a group or single object)
//     this.clipboard.clone((clonedObj: any) => {
//       canvas.discardActiveObject();

//       clonedObj.set({
//         left: (clonedObj.left ?? 0) + 20,
//         top: (clonedObj.top ?? 0) + 20,
//         evented: true,
//       });

//       if (clonedObj.type === 'activeSelection') {
//         // Need to ungroup, add all objects, and group them again
//         clonedObj.canvas = canvas;
//         clonedObj.forEachObject((obj: fabric.Object) => {
//           canvas.add(obj);
//         });
//         // Select all pasted objects
//         canvas.setActiveObject(clonedObj);
//       } else {
//         canvas.add(clonedObj);
//         canvas.setActiveObject(clonedObj);
//       }

//       canvas.requestRenderAll();
//     });
//   }

//   exportImage() {
//     const url = this.planState.exportAsImage();
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = 'floorplan.png';
//     link.click();
//   }
// }

// import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
// import { fabric } from 'fabric';
// import { PlanStateService } from '../services/plan-state.service';
// import { HistoryService } from '../services/history.service';
// function generateBuildingId() {
//   return 'bld_' + Math.random().toString(36).substr(2, 9);
// }
// function generateFloorId(buildingId: string, floorNum: number) {
//   return `${buildingId}_F${floorNum}`;
// }
// function generateRoomId(buildingId: string, floorNum: number, roomNum: number) {
//   return `${buildingId}_F${floorNum}_R${roomNum}`;
// }

// @Component({
//   selector: 'app-canvas',
//   templateUrl: './canvas.component.html',
//   styleUrls: ['./canvas.component.css'],
// })
// export class CanvasComponent implements AfterViewInit {
//   @ViewChild('fabricCanvas', { static: true })
//   fabricCanvas!: ElementRef<HTMLCanvasElement>;
//   canvas!: fabric.Canvas;
//   private clipboard: any = null;

//   currentBuilding: fabric.Object | null = null;
//   currentFloors: number = 0;
//   currentBuildingId: string | null = null;

//   constructor(
//     private planState: PlanStateService,
//     private history: HistoryService
//   ) {}

//   ngAfterViewInit() {
//     // Register custom properties for serialization , this is used to identify room and floor labels
//     (fabric.Text.prototype as any).toObject = (function (toObject) {
//       return function (this: any, properties: any[] = []) {
//         return toObject.call(
//           this,
//           (properties || []).concat(['dataRoom', 'dataFloor'])
//         );
//       };
//     })((fabric.Text.prototype as any).toObject);

//     this.canvas = new fabric.Canvas(this.fabricCanvas.nativeElement, {
//       backgroundColor: '#f5f5f5',
//       selection: true,
//     });
//     this.planState.setCanvas(this.canvas);
//     this.history.init(this.canvas);

//     this.canvas.on('object:added', () => this.history.saveState());
//     this.canvas.on('object:modified', () => this.history.saveState());
//     this.canvas.on('object:removed', () => this.history.saveState());
//   }

//   addShape(data: any) {
//     debugger;
//     // Remove previous shapes/floors/rooms
//     this.canvas.clear();
//     this.currentBuilding = null;
//     this.currentFloors = 0;

//     let shape: fabric.Object | null = null;
//     if (data.shape === 'Rectangle') {
//       shape = new fabric.Rect({
//         left: 100,
//         top: 100,
//         width: 250,
//         height: 140,
//         fill: '#b3d9ff',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     } else if (data.shape === 'Triangle') {
//       shape = new fabric.Triangle({
//         left: 120,
//         top: 120,
//         width: 200,
//         height: 160,
//         fill: '#ffe0b3',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     } else if (data.shape === 'Polygon') {
//       const sides = data.sides || 5;
//       const radius = 90;
//       const points = [];
//       for (let i = 0; i < sides; i++) {
//         const angle = (i / sides) * 2 * Math.PI;
//         points.push({
//           x: 250 + radius * Math.cos(angle),
//           y: 200 + radius * Math.sin(angle),
//         });
//       }
//       shape = new fabric.Polygon(points, {
//         fill: '#c3f7c0',
//         stroke: '#333',
//         strokeWidth: 2,
//       });
//     }
//     if (shape) {
//       this.canvas.add(shape);
//       this.canvas.setActiveObject(shape);
//       this.currentBuilding = shape;
//       this.canvas.requestRenderAll();
//     }
//   }

//   divideShape(data: any) {
//     let activeObject = this.canvas.getActiveObject();
//     if (!activeObject) return;

//     if (
//       !(activeObject instanceof fabric.Rect) &&
//       !(activeObject instanceof fabric.Triangle) &&
//       !(activeObject instanceof fabric.Polygon) &&
//       !(activeObject instanceof fabric.Group) // allow group for rooms
//     ) {
//       return;
//     }

//     let buildingId = (activeObject as any).buildingId;
//     if (!buildingId) {
//       buildingId = generateBuildingId();
//       (activeObject as any).buildingId = buildingId;
//     }

//     this.currentBuilding = activeObject;
//     this.currentBuildingId = buildingId;

//     const obj = activeObject;
//     const left = obj.left ?? 100;
//     const top = obj.top ?? 100;
//     const width = ('width' in obj ? obj.width : 200) * (obj.scaleX ?? 1);
//     const height = ('height' in obj ? obj.height : 120) * (obj.scaleY ?? 1);

//     if (data.type === 'floors') {
//       // ✅ Start fresh when creating floors
//       const buildingClone = fabric.util.object.clone(obj);
//       (buildingClone as any).buildingId = buildingId;

//       const elements: fabric.Object[] = [buildingClone];
//       this.currentFloors = data.count;

//       for (let i = 0; i < data.count; i++) {
//         if (i > 0) {
//           const y = top + (height * i) / data.count;
//           const line = new fabric.Line([left, y, left + width, y], {
//             stroke: 'red',
//             selectable: false,
//             evented: false,
//           });
//           (line as any).buildingId = buildingId;
//           elements.push(line);
//         }
//         const floorLabel = new fabric.Text(`Floor ${i + 1}`, {
//           left: left + 5,
//           top: top + (height * i) / data.count + 5,
//           fontSize: 16,
//           fill: '#333',
//           fontWeight: 'bold',
//           originX: 'left',
//           originY: 'top',
//         });
//         (floorLabel as any).buildingId = buildingId;
//         (floorLabel as any).dataFloor = i + 1;
//         elements.push(floorLabel);
//       }

//       this.canvas.remove(obj);
//       const group = new fabric.Group(elements, {
//         left,
//         top,
//         subTargetCheck: true,
//       });
//       (group as any).buildingId = buildingId;

//       console.log('✅ Floors created:', group._objects);

//       this.canvas.add(group);
//       this.canvas.setActiveObject(group);
//       this.canvas.requestRenderAll();
//     } else if (data.type === 'rooms') {
//       if (!data.floor || !data.rooms) return;
//       if (!this.currentFloors || data.floor > this.currentFloors) return;

//       const floorHeight = height / this.currentFloors;
//       const yStart = top + floorHeight * (data.floor - 1);
//       const yEnd = yStart + floorHeight;

//       const newElements: fabric.Object[] = [];

//       for (let i = 1; i < data.rooms; i++) {
//         const x = left + (width * i) / data.rooms;
//         console.log(`🟦 Vertical line at x=${x}`);
//         const line = new fabric.Line([x, yStart, x, yEnd], {
//           stroke: 'blue',
//           selectable: false,
//           evented: false,
//         });
//         (line as any).buildingId = buildingId;
//         newElements.push(line);
//       }

//       for (let i = 0; i < data.rooms; i++) {
//         const roomLabelX = left + (width * i) / data.rooms + 5;
//         const roomLabelY = yStart + 27;
//         console.log(`🏷️ Room ${i + 1} at (${roomLabelX}, ${roomLabelY})`);
//         const roomLabel = new fabric.Text(`Room ${i + 1}`, {
//           left: roomLabelX,
//           top: roomLabelY,
//           fontSize: 14,
//           fill: '#333',
//           originX: 'left',
//           originY: 'top',
//         });
//         (roomLabel as any).buildingId = buildingId;
//         (roomLabel as any).dataRoom = i + 1;
//         (roomLabel as any).dataFloor = data.floor;
//         newElements.push(roomLabel);
//       }

//       // ✅ Only merge into existing group
//       if (activeObject.type === 'group') {
//         const group = activeObject as fabric.Group;
//         newElements.forEach((el) => group.addWithUpdate(el));
//         this.canvas.requestRenderAll();
//         console.log('✅ Rooms added:', newElements);
//         return;
//       }
//     }
//   }

//   exportToJSON() {
//     const json = this.canvas.toJSON();
//     const blob = new Blob([JSON.stringify(json)], { type: 'application/json' });
//     const url = URL.createObjectURL(blob);

//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'canvas.json';
//     a.click();

//     URL.revokeObjectURL(url);
//   }

//   importFromJSON(json: string) {
//     this.canvas.loadFromJSON(json, () => {
//       this.canvas.renderAll();
//       // Optionally, set currentBuilding after loading if you want
//       // this.currentBuilding = this.canvas.getObjects()[0] || null;
//     });
//   }

//   onFileSelected(event: any) {
//     const file = event.target.files[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       const json = e.target?.result as string;
//       this.importFromJSON(json);
//     };
//     reader.readAsText(file);
//   }
//   deleteSelected() {
//     const canvas = this.planState.getCanvas();
//     const active = canvas.getActiveObject();
//     if (active) {
//       canvas.remove(active);
//     }
//     canvas.discardActiveObject();
//     canvas.renderAll();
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

//   async copy() {
//     // debugger;
//     const canvas = this.planState.getCanvas();
//     const activeObject = canvas.getActiveObject();

//     if (!activeObject) return;

//     // Support for multi-selection (active selection)
//     if (activeObject.type === 'activeSelection') {
//       // Clone all selected objects as a group
//       this.clipboard = await new Promise<fabric.ActiveSelection>((resolve) => {
//         (activeObject as fabric.ActiveSelection).clone(
//           (cloned: fabric.ActiveSelection) => {
//             resolve(cloned);
//           }
//         );
//       });
//     } else {
//       // Single object
//       this.clipboard = await new Promise<fabric.Object>((resolve) => {
//         (activeObject as fabric.Object).clone((cloned: fabric.Object) => {
//           resolve(cloned);
//         });
//       });
//     }
//   }

//   async paste() {
//     // debugger;
//     if (!this.clipboard) return;
//     const canvas = this.planState.getCanvas();

//     // Clone the clipboard object (could be a group or single object)
//     this.clipboard.clone((clonedObj: any) => {
//       canvas.discardActiveObject();

//       clonedObj.set({
//         left: (clonedObj.left ?? 0) + 20,
//         top: (clonedObj.top ?? 0) + 20,
//         evented: true,
//       });

//       if (clonedObj.type === 'activeSelection') {
//         // Need to ungroup, add all objects, and group them again
//         clonedObj.canvas = canvas;
//         clonedObj.forEachObject((obj: fabric.Object) => {
//           canvas.add(obj);
//         });
//         // Select all pasted objects
//         canvas.setActiveObject(clonedObj);
//       } else {
//         canvas.add(clonedObj);
//         canvas.setActiveObject(clonedObj);
//       }

//       canvas.requestRenderAll();
//     });
//   }

//   exportImage() {
//     const url = this.planState.exportAsImage();
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = 'floorplan.png';
//     link.click();
//   }
// }

import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { fabric } from 'fabric';
import { PlanStateService } from '../services/plan-state.service';
import { HistoryService } from '../services/history.service';

// 🔑 ID generators
function generateBuildingId() {
  return 'bld_' + Math.random().toString(36).substr(2, 9);
}
function generateFloorId(buildingId: string, floorNum: number) {
  return `${buildingId}_F${floorNum}`;
}
function generateRoomId(buildingId: string, floorNum: number, roomNum: number) {
  return `${buildingId}_F${floorNum}_R${roomNum}`;
}

@Component({
  selector: 'app-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.css'],
})
export class CanvasComponent implements AfterViewInit {
  @ViewChild('fabricCanvas', { static: true })
  fabricCanvas!: ElementRef<HTMLCanvasElement>;
  canvas!: fabric.Canvas;
  private clipboard: any = null;

  currentBuilding: fabric.Object | null = null;
  currentFloors: number = 0;
  currentBuildingId: string | null = null;

  constructor(
    private planState: PlanStateService,
    private history: HistoryService
  ) {}

  ngAfterViewInit() {
    // Extend Fabric objects with our custom IDs
    const customProps = [
      'buildingId',
      'floorId',
      'roomId',
      'dataFloor',
      'dataRoom',
    ];
    (fabric.Object.prototype as any).toObject = (function (toObject) {
      return function (this: any, properties: any[] = []) {
        return toObject.call(this, (properties || []).concat(customProps));
      };
    })((fabric.Object.prototype as any).toObject);

    this.canvas = new fabric.Canvas(this.fabricCanvas.nativeElement, {
      backgroundColor: '#f5f5f5',
      selection: true,
    });
    this.planState.setCanvas(this.canvas);
    this.history.init(this.canvas);

    this.canvas.on('object:added', () => this.history.saveState());
    this.canvas.on('object:modified', () => this.history.saveState());
    this.canvas.on('object:removed', () => this.history.saveState());
  }

  addShape(data: any) {
    this.canvas.clear();
    this.currentBuilding = null;
    this.currentFloors = 0;

    let shape: fabric.Object | null = null;
    if (data.shape === 'Rectangle') {
      shape = new fabric.Rect({
        left: 100,
        top: 100,
        width: 250,
        height: 140,
        fill: '#b3d9ff',
        stroke: '#333',
        strokeWidth: 2,
      });
    } else if (data.shape === 'Triangle') {
      shape = new fabric.Triangle({
        left: 120,
        top: 120,
        width: 200,
        height: 160,
        fill: '#ffe0b3',
        stroke: '#333',
        strokeWidth: 2,
      });
    } else if (data.shape === 'Polygon') {
      const sides = data.sides || 5;
      const radius = 90;
      const points = [];
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * 2 * Math.PI;
        points.push({
          x: 250 + radius * Math.cos(angle),
          y: 200 + radius * Math.sin(angle),
        });
      }
      shape = new fabric.Polygon(points, {
        fill: '#c3f7c0',
        stroke: '#333',
        strokeWidth: 2,
      });
    }

    if (shape) {
      // 🔑 Every building gets an ID immediately
      const buildingId = generateBuildingId();
      (shape as any).buildingId = buildingId;

      this.canvas.add(shape);
      this.canvas.setActiveObject(shape);
      this.currentBuilding = shape;
      this.currentBuildingId = buildingId;
      this.canvas.requestRenderAll();
    }
  }

  divideShape(data: any) {
    let activeObject = this.canvas.getActiveObject();
    if (!activeObject) return;

    if (
      !(activeObject instanceof fabric.Rect) &&
      !(activeObject instanceof fabric.Triangle) &&
      !(activeObject instanceof fabric.Polygon) &&
      !(activeObject instanceof fabric.Group)
    ) {
      return;
    }

    let buildingId = (activeObject as any).buildingId;
    if (!buildingId) {
      buildingId = generateBuildingId();
      (activeObject as any).buildingId = buildingId;
    }

    this.currentBuilding = activeObject;
    this.currentBuildingId = buildingId;

    const obj = activeObject;
    const left = obj.left ?? 100;
    const top = obj.top ?? 100;
    const width = ('width' in obj ? obj.width : 200) * (obj.scaleX ?? 1);
    const height = ('height' in obj ? obj.height : 120) * (obj.scaleY ?? 1);

    if (data.type === 'floors') {
      const buildingClone = fabric.util.object.clone(obj);
      (buildingClone as any).buildingId = buildingId;

      const elements: fabric.Object[] = [buildingClone];
      this.currentFloors = data.count;

      for (let i = 0; i < data.count; i++) {
        if (i > 0) {
          const y = top + (height * i) / data.count;
          const line = new fabric.Line([left, y, left + width, y], {
            stroke: 'red',
            selectable: false,
            evented: false,
          });
          (line as any).buildingId = buildingId;
          elements.push(line);
        }

        const floorLabel = new fabric.Text(`Floor ${i + 1}`, {
          left: left + 5,
          top: top + (height * i) / data.count + 5,
          fontSize: 16,
          fill: '#333',
          fontWeight: 'bold',
          originX: 'left',
          originY: 'top',
        });
        (floorLabel as any).buildingId = buildingId;
        (floorLabel as any).dataFloor = i + 1;
        (floorLabel as any).floorId = generateFloorId(buildingId, i + 1);
        elements.push(floorLabel);
      }

      this.canvas.remove(obj);
      const group = new fabric.Group(elements, {
        left,
        top,
        subTargetCheck: true,
      });
      (group as any).buildingId = buildingId;

      this.canvas.add(group);
      this.canvas.setActiveObject(group);
      this.canvas.requestRenderAll();
    } else if (data.type === 'rooms') {
      if (!data.floor || !data.rooms) return;
      if (!this.currentFloors || data.floor > this.currentFloors) return;

      const floorId = generateFloorId(buildingId, data.floor);
      const floorHeight = height / this.currentFloors;
      const yStart = top + floorHeight * (data.floor - 1);
      const yEnd = yStart + floorHeight;

      const newElements: fabric.Object[] = [];

      for (let i = 1; i < data.rooms; i++) {
        const x = left + (width * i) / data.rooms;
        const line = new fabric.Line([x, yStart, x, yEnd], {
          stroke: 'blue',
          selectable: false,
          evented: false,
        });
        (line as any).buildingId = buildingId;
        (line as any).floorId = floorId;
        newElements.push(line);
      }

      for (let i = 0; i < data.rooms; i++) {
        const roomLabelX = left + (width * i) / data.rooms + 5;
        const roomLabelY = yStart + 27;
        const roomLabel = new fabric.Text(`Room ${i + 1}`, {
          left: roomLabelX,
          top: roomLabelY,
          fontSize: 14,
          fill: '#333',
          originX: 'left',
          originY: 'top',
        });
        (roomLabel as any).buildingId = buildingId;
        (roomLabel as any).dataRoom = i + 1;
        (roomLabel as any).dataFloor = data.floor;
        (roomLabel as any).floorId = floorId;
        (roomLabel as any).roomId = generateRoomId(
          buildingId,
          data.floor,
          i + 1
        );
        newElements.push(roomLabel);
      }

      if (activeObject.type === 'group') {
        const group = activeObject as fabric.Group;
        newElements.forEach((el) => group.addWithUpdate(el));
        this.canvas.requestRenderAll();
        return;
      }
    }
  }

  exportToJSON() {
    const json = this.canvas.toJSON([
      'buildingId',
      'floorId',
      'roomId',
      'dataFloor',
      'dataRoom',
    ]);
    const blob = new Blob([JSON.stringify(json, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'canvas.json';
    a.click();

    URL.revokeObjectURL(url);
  }

  importFromJSON(json: string) {
    this.canvas.loadFromJSON(json, () => {
      this.canvas.renderAll();

      // 🔎 Find first building object in the canvas
      const objects = this.canvas.getObjects();
      let buildingObj: fabric.Object | null = null;

      for (const obj of objects) {
        if ((obj as any).buildingId) {
          buildingObj = obj;
          break;
        }
      }

      if (buildingObj) {
        this.currentBuilding = buildingObj;
        this.currentBuildingId = (buildingObj as any).buildingId;

        // Count floor labels for this building
        const floorLabels = objects.filter(
          (o: any) =>
            o.type === 'text' &&
            o.buildingId === this.currentBuildingId &&
            o.floorId
        );
        this.currentFloors = floorLabels.length;
      } else {
        this.currentBuilding = null;
        this.currentBuildingId = null;
        this.currentFloors = 0;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const json = e.target?.result as string;
      this.importFromJSON(json);
    };
    reader.readAsText(file);
  }
  // ... rest of your methods (deleteSelected, rotate, undo, redo, copy, paste, exportImage) remain unchanged
  deleteSelected() {
    const canvas = this.planState.getCanvas();
    const active = canvas.getActiveObject();
    if (active) {
      canvas.remove(active);
    }
    canvas.discardActiveObject();
    canvas.renderAll();
  }
  rotate() {
    const canvas = this.planState.getCanvas();
    const obj = canvas.getActiveObject();
    if (obj) {
      obj.rotate((obj.angle ?? 0) + 45);
      canvas.requestRenderAll();
    }
  }

  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }

  async copy() {
    // debugger;
    const canvas = this.planState.getCanvas();
    const activeObject = canvas.getActiveObject();

    if (!activeObject) return;

    // Support for multi-selection (active selection)
    if (activeObject.type === 'activeSelection') {
      // Clone all selected objects as a group
      this.clipboard = await new Promise<fabric.ActiveSelection>((resolve) => {
        (activeObject as fabric.ActiveSelection).clone(
          (cloned: fabric.ActiveSelection) => {
            resolve(cloned);
          }
        );
      });
    } else {
      // Single object
      this.clipboard = await new Promise<fabric.Object>((resolve) => {
        (activeObject as fabric.Object).clone((cloned: fabric.Object) => {
          resolve(cloned);
        });
      });
    }
  }

  async paste() {
    // debugger;
    if (!this.clipboard) return;
    const canvas = this.planState.getCanvas();

    // Clone the clipboard object (could be a group or single object)
    this.clipboard.clone((clonedObj: any) => {
      canvas.discardActiveObject();

      clonedObj.set({
        left: (clonedObj.left ?? 0) + 20,
        top: (clonedObj.top ?? 0) + 20,
        evented: true,
      });

      if (clonedObj.type === 'activeSelection') {
        // Need to ungroup, add all objects, and group them again
        clonedObj.canvas = canvas;
        clonedObj.forEachObject((obj: fabric.Object) => {
          canvas.add(obj);
        });
        // Select all pasted objects
        canvas.setActiveObject(clonedObj);
      } else {
        canvas.add(clonedObj);
        canvas.setActiveObject(clonedObj);
      }

      canvas.requestRenderAll();
    });
  }

  exportImage() {
    const url = this.planState.exportAsImage();
    const link = document.createElement('a');
    link.href = url;
    link.download = 'floorplan.png';
    link.click();
  }
}
