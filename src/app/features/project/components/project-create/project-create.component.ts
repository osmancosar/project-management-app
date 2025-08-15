// src/app/features/projects/components/project-create/project-create.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import type { ProjectMember } from '../../services/project.service';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgFor, NgIf],
  templateUrl: './project-create.component.html',
  styleUrls: ['./project-create.component.scss']
})
export class ProjectCreateComponent implements OnInit {
  projectForm: FormGroup;
  isSubmitting = false;
  currentStep = 1;
  totalSteps = 3;

  // Demo ekip üyeleri - service'den gelecek
  availableManagers: ProjectMember[] = [];
  availableMembers: ProjectMember[] = [];
  selectedMembers: Set<string> = new Set();

  statusOptions = [
    { value: 'planning', label: 'Planlanıyor' },
    { value: 'active', label: 'Aktif' },
    { value: 'on-hold', label: 'Beklemede' }
  ];

  priorityOptions = [
    { value: 'high', label: 'Yüksek', color: '#e53e3e', icon: '🔴' },
    { value: 'medium', label: 'Orta', color: '#ed8936', icon: '🟡' },
    { value: 'low', label: 'Düşük', color: '#48bb78', icon: '🟢' }
  ];

  tagSuggestions = [
    'web', 'mobile', 'backend', 'frontend', 'api', 'database', 
    'ui-ux', 'e-commerce', 'crm', 'analytics',
    'react', 'angular', 'vue', 'nodejs', 'python', 'java',
    'flutter', 'react-native', 'ios', 'android'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private projectService: ProjectService
  ) {
    this.projectForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadAvailableMembers();
  }

  private createForm(): FormGroup {
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const defaultEndDate = nextMonth.toISOString().split('T')[0];

    return this.fb.group({
      // Step 1: Temel Bilgiler
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
      priority: ['medium', Validators.required],
      client: [''],
      
      // Step 2: Tarih ve Bütçe
      startDate: [today, Validators.required],
      dueDate: [defaultEndDate, Validators.required],
      budget: [0, [Validators.min(0)]],
      
      // Step 3: Ekip ve Etiketler
      managerId: ['', Validators.required],
      tags: ['']
    });
  }

  private loadAvailableMembers(): void {
    const members = this.projectService.getAvailableMembers();
    this.availableManagers = members.filter((m: ProjectMember) => m.role.includes('Lideri') || m.role.includes('Lead'));
    this.availableMembers = members;
  }

  // Step Navigation
  nextStep(): void {
    if (this.isStepValid(this.currentStep)) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  goToStep(step: number): void {
    this.currentStep = step;
  }

  isStepValid(step: number): boolean {
    switch (step) {
      case 1:
        return !!(this.projectForm.get('name')?.valid && 
                 this.projectForm.get('description')?.valid &&
                 this.projectForm.get('priority')?.valid);
      case 2:
        return !!(this.projectForm.get('startDate')?.valid && 
                 this.projectForm.get('dueDate')?.valid &&
                 this.isDateRangeValid());
      case 3:
        return !!(this.projectForm.get('managerId')?.valid);
      default:
        return false;
    }
  }

  isDateRangeValid(): boolean {
    const startDate = this.projectForm.get('startDate')?.value;
    const endDate = this.projectForm.get('dueDate')?.value;
    
    if (!startDate || !endDate) return false;
    
    return new Date(startDate) <= new Date(endDate);
  }

  // Ekip üyesi seçimi
  toggleMember(memberId: string): void {
    if (this.selectedMembers.has(memberId)) {
      this.selectedMembers.delete(memberId);
    } else {
      this.selectedMembers.add(memberId);
    }
  }

  isMemberSelected(memberId: string): boolean {
    return this.selectedMembers.has(memberId);
  }

  // Tag Management
  addTag(tag: string): void {
    const currentTags = this.getCurrentTags();
    if (!currentTags.includes(tag)) {
      const newTags = [...currentTags, tag].join(', ');
      this.projectForm.patchValue({ tags: newTags });
    }
  }

  removeTag(tag: string): void {
    const currentTags = this.getCurrentTags();
    const newTags = currentTags.filter(t => t !== tag).join(', ');
    this.projectForm.patchValue({ tags: newTags });
  }

  getCurrentTags(): string[] {
    const tagsString = this.projectForm.get('tags')?.value || '';
    return tagsString.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag);
  }

  onTagInput(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      const input = event.target as HTMLInputElement;
      const value = input.value.trim();
      
      if (value) {
        this.addTag(value);
        input.value = '';
      }
      event.preventDefault();
    }
  }

  // Form submission
  onSubmit(): void {
    if (this.projectForm.valid && this.currentStep === this.totalSteps) {
      this.isSubmitting = true;
      
      const formValue = this.projectForm.value;
      const selectedManager = this.availableManagers.find(m => m.id === formValue.managerId);
      const selectedMembersList = this.availableMembers.filter(m => this.selectedMembers.has(m.id));
      
      // Tags'i array'e çevir
      const tagsArray = this.getCurrentTags();

      const projectData = {
        name: formValue.name,
        description: formValue.description,
        status: 'planning' as const,
        priority: formValue.priority,
        progress: 0,
        startDate: formValue.startDate,
        dueDate: formValue.dueDate,
        budget: formValue.budget || 0,
        spent: 0,
        client: formValue.client || '',
        manager: selectedManager!,
        members: selectedMembersList,
        tasksTotal: 0,
        tasksCompleted: 0,
        tags: tagsArray
      };

      try {
        // Service'e proje ekle
        this.projectService.addProject(projectData);
        
        // Başarı mesajı göster ve listeye yönlendir
        setTimeout(() => {
          this.isSubmitting = false;
          this.router.navigate(['/projects']);
        }, 1000);
      } catch (error) {
        console.error('Proje oluşturulurken hata:', error);
        alert('Proje oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
        this.isSubmitting = false;
      }
    } else {
      // Form hatalarını göster
      this.markFormGroupTouched();
    }
  }

  // Form validation helper
  private markFormGroupTouched(): void {
    Object.keys(this.projectForm.controls).forEach(key => {
      const control = this.projectForm.get(key);
      control?.markAsTouched();
    });
  }

  // Field validation check
  isFieldInvalid(fieldName: string): boolean {
    const field = this.projectForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.projectForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} gereklidir`;
      if (field.errors['minlength']) return `En az ${field.errors['minlength'].requiredLength} karakter olmalıdır`;
      if (field.errors['maxlength']) return `En fazla ${field.errors['maxlength'].requiredLength} karakter olabilir`;
      if (field.errors['min']) return `0'dan büyük olmalıdır`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Proje adı',
      description: 'Proje açıklaması',
      priority: 'Öncelik',
      startDate: 'Başlangıç tarihi',
      dueDate: 'Bitiş tarihi',
      managerId: 'Proje lideri',
      budget: 'Bütçe'
    };
    return labels[fieldName] || fieldName;
  }

  // Navigation
  goBack(): void {
    this.router.navigate(['/projects']);
  }

  cancel(): void {
    if (confirm('Proje oluşturmayı iptal etmek istediğinizden emin misiniz?')) {
      this.router.navigate(['/projects']);
    }
  }

  // Form reset
  resetForm(): void {
    this.projectForm.reset();
    this.selectedMembers.clear();
    this.currentStep = 1;
    
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const defaultEndDate = nextMonth.toISOString().split('T')[0];
    
    this.projectForm.patchValue({
      priority: 'medium',
      startDate: today,
      dueDate: defaultEndDate,
      budget: 0
    });
  }

  // Step utilities
  getStepTitle(step: number): string {
    switch (step) {
      case 1: return 'Temel Bilgiler';
      case 2: return 'Tarih & Bütçe';
      case 3: return 'Ekip & Etiketler';
      default: return '';
    }
  }

  getStepDescription(step: number): string {
    switch (step) {
      case 1: return 'Projenin adı, açıklaması ve öncelik bilgileri';
      case 2: return 'Başlangıç tarihi, bitiş tarihi ve bütçe bilgileri';
      case 3: return 'Proje lideri, ekip üyeleri ve etiketler';
      default: return '';
    }
  }

  // Template helpers
  get isFirstStep(): boolean {
    return this.currentStep === 1;
  }

  get isLastStep(): boolean {
    return this.currentStep === this.totalSteps;
  }

  get canProceed(): boolean {
    return this.isStepValid(this.currentStep);
  }

  getProgressPercentage(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }
}