import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
// import { ToolbarComponent } from './toolbar/toolbar.component';
import { CanvasComponent } from './canvas/canvas.component';
import { SidebarComponent } from './sidebar/sidebar.component';

@NgModule({
  declarations: [
    AppComponent,
    // ToolbarComponent,
    CanvasComponent,
    SidebarComponent,
  ],
  imports: [
    BrowserModule,
    FormsModule,
    // ...other modules (FormsModule, etc)
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
