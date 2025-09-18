import { Component, ViewChild } from '@angular/core';
import { CanvasComponent } from './canvas/canvas.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  title = 'roomsketcher-app';

  @ViewChild('canvas') canvas!: CanvasComponent;

  onAddShape(data: any) {
    // debugger;
    this.canvas.addShape(data);
  }

  onDivideShape(data: any) {
    this.canvas.divideShape(data);
  }
}
