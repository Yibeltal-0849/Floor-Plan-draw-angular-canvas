import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent {
  // buildingShapes = ['Rectangle', 'Triangle', 'Polygon'];
  buildingShapes = ['Rectangle'];
  selectedShape = 'Rectangle';
  showPolygonSides = false;
  polygonSides = 5;

  @Output() addShape = new EventEmitter<any>();
  @Output() divideShape = new EventEmitter<any>();

  onAddShape() {
    // debugger;
    const data: any = { shape: this.selectedShape };
    if (this.selectedShape === 'Polygon') {
      data.sides = this.polygonSides;
    }
    this.addShape.emit(data);
  }

  onShapeChange() {
    this.showPolygonSides = this.selectedShape === 'Polygon';
  }

  onDivide(type: 'floors' | 'rooms') {
    debugger;
    let promptMsg = '';
    if (type === 'floors') {
      promptMsg = 'How many floors do you need?';
      const num = prompt(promptMsg);
      if (num) {
        this.divideShape.emit({ type: 'floors', count: +num });
      }
    } else {
      const floor = prompt('In which floor to add room ? (e.g. 1)');
      if (!floor) return;
      const rooms = prompt('How many rooms do you need?');
      if (!rooms) return;
      this.divideShape.emit({ type: 'rooms', floor: +floor, rooms: +rooms });
    }
  }
}
