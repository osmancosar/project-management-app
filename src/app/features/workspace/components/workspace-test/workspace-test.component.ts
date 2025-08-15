import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-workspace-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="workspace-test">
      <h1>Workspace Test Component</h1>
      <p>Bu bileşen workspace test amaçlı oluşturulmuştur.</p>
    </div>
  `,
  styles: [
    `
    .workspace-test {
      padding: 2rem;
      text-align: center;
    }
    `,
  ],
})
export class WorkspaceTestComponent {}
