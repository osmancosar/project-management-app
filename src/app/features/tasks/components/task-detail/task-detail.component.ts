// src/app/features/tasks/components/task-detail/task-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="task-detail-container">
      <div class="header-section">
        <button class="btn-back" (click)="goBack()">
          <i class="icon">←</i>
          Geri
        </button>
        <h1>🔧 Görev Detayı</h1>
      </div>
      
      <div class="content-section">
        <div class="placeholder">
          <div class="placeholder-icon">🚧</div>
          <h2>Görev Detay Sayfası</h2>
          <p>Görev ID: {{ taskId }}</p>
          <p>Bu sayfa henüz geliştirilmedi. Yakında eklenecek özellikler:</p>
          <ul>
            <li>Görev detayları</li>
            <li>Zaman takibi</li>
            <li>Yorum sistemi</li>
            <li>Dosya ekleri</li>
            <li>Alt görevler</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-detail-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
      
      .header-section {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 2rem;
        
        .btn-back {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: #f7fafc;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          color: #4a5568;
          cursor: pointer;
          transition: all 0.2s ease;
          
          &:hover {
            background: #edf2f7;
            border-color: #cbd5e0;
          }
        }
        
        h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #1a202c;
          margin: 0;
        }
      }
      
      .content-section {
        background: white;
        padding: 3rem;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        
        .placeholder {
          text-align: center;
          
          .placeholder-icon {
            font-size: 4rem;
            margin-bottom: 1rem;
          }
          
          h2 {
            font-size: 1.5rem;
            color: #4a5568;
            margin-bottom: 1rem;
          }
          
          p {
            color: #718096;
            margin-bottom: 1rem;
          }
          
          ul {
            text-align: left;
            max-width: 300px;
            margin: 0 auto;
            color: #718096;
          }
        }
      }
    }
  `]
})
export class TaskDetailComponent implements OnInit {
  taskId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.taskId = this.route.snapshot.params['id'] || '';
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}