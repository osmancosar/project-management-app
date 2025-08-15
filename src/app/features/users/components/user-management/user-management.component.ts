// src/app/features/users/components/user-management/user-management.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'developer' | 'designer' | 'client';
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  avatar: string;
  department?: string;
  position?: string;
  joinDate: string;
  lastLogin?: string;
  projectsCount: number;
  tasksCount: number;
  permissions: string[];
  location?: string;
  timezone?: string;
  skills?: string[];
  bio?: string;
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  settings: {
    notifications: boolean;
    darkMode: boolean;
    language: 'tr' | 'en';
  };
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  pendingUsers: number;
  suspendedUsers: number;
  newUsersThisMonth: number;
  usersByRole: { [key: string]: number };
  usersByDepartment: { [key: string]: number };
}

interface FilterOptions {
  search: string;
  role: string;
  status: string;
  department: string;
  sortBy: 'name' | 'email' | 'joinDate' | 'lastLogin' | 'projectsCount';
  sortOrder: 'asc' | 'desc';
  itemsPerPage: number;
  currentPage: number;
}

interface NewUser {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'developer' | 'designer' | 'client';
  department?: string;
  position?: string;
  location?: string;
  skills?: string[];
  bio?: string;
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUsers: Set<string> = new Set();
  stats: UserStats = {
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
    suspendedUsers: 0,
    newUsersThisMonth: 0,
    usersByRole: {},
    usersByDepartment: {}
  };

  filters: FilterOptions = {
    search: '',
    role: '',
    status: '',
    department: '',
    sortBy: 'name',
    sortOrder: 'asc',
    itemsPerPage: 10,
    currentPage: 1
  };

  // UI State
  isLoading = false;
  showBulkActions = false;
  viewMode: 'grid' | 'table' = 'table';
  showUserModal = false;
  showDeleteConfirm = false;
  editingUser: User | null = null;
  userToDelete: User | null = null;
  isAddingNewUser = false;

  // New User Form
  newUser: NewUser = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'developer',
    department: '',
    position: '',
    location: '',
    skills: [],
    bio: '',
    socialLinks: {
      linkedin: '',
      github: '',
      twitter: ''
    }
  };

  skillsInput = '';

  // Options
  roleOptions = [
    { value: 'admin', label: 'Admin', color: '#e53e3e' },
    { value: 'manager', label: 'Proje Yöneticisi', color: '#805ad5' },
    { value: 'developer', label: 'Geliştirici', color: '#3182ce' },
    { value: 'designer', label: 'Tasarımcı', color: '#d69e2e' },
    { value: 'client', label: 'Müşteri', color: '#38a169' }
  ];

  statusOptions = [
    { value: 'active', label: 'Aktif', color: '#38a169' },
    { value: 'inactive', label: 'Pasif', color: '#718096' },
    { value: 'pending', label: 'Beklemede', color: '#d69e2e' },
    { value: 'suspended', label: 'Askıya Alınmış', color: '#e53e3e' }
  ];

  departmentOptions = [
    'Geliştirme',
    'Tasarım',
    'Proje Yönetimi',
    'Pazarlama',
    'Satış',
    'İK',
    'Finans',
    'Müşteri Hizmetleri'
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadUsers();
    this.calculateStats();
  }

  private loadUsers(): void {
    this.isLoading = true;
    
    // Gerçek uygulamada API'den kullanıcıları çek
    // Şimdilik localStorage'dan kontrol et
    const savedUsers = localStorage.getItem('projehub_users');
    if (savedUsers) {
      this.users = JSON.parse(savedUsers);
    }

    this.applyFilters();
    this.calculateStats();
    this.isLoading = false;
  }

  private saveUsers(): void {
    localStorage.setItem('projehub_users', JSON.stringify(this.users));
  }

  private calculateStats(): void {
    this.stats.totalUsers = this.users.length;
    this.stats.activeUsers = this.users.filter(u => u.status === 'active').length;
    this.stats.pendingUsers = this.users.filter(u => u.status === 'pending').length;
    this.stats.suspendedUsers = this.users.filter(u => u.status === 'suspended').length;
    
    // Son ay içinde katılan kullanıcılar
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    this.stats.newUsersThisMonth = this.users.filter(u => 
      new Date(u.joinDate) >= oneMonthAgo
    ).length;

    // Role göre dağılım
    this.stats.usersByRole = {};
    this.users.forEach(user => {
      this.stats.usersByRole[user.role] = (this.stats.usersByRole[user.role] || 0) + 1;
    });

    // Departman göre dağılım
    this.stats.usersByDepartment = {};
    this.users.forEach(user => {
      if (user.department) {
        this.stats.usersByDepartment[user.department] = (this.stats.usersByDepartment[user.department] || 0) + 1;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.users];

    // Arama filtresi
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      filtered = filtered.filter(user => 
        user.firstName.toLowerCase().includes(search) ||
        user.lastName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        (user.department && user.department.toLowerCase().includes(search))
      );
    }

    // Role filtresi
    if (this.filters.role) {
      filtered = filtered.filter(user => user.role === this.filters.role);
    }

    // Durum filtresi
    if (this.filters.status) {
      filtered = filtered.filter(user => user.status === this.filters.status);
    }

    // Departman filtresi
    if (this.filters.department) {
      filtered = filtered.filter(user => user.department === this.filters.department);
    }

    // Sıralama
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (this.filters.sortBy) {
        case 'name':
          aValue = `${a.firstName} ${a.lastName}`;
          bValue = `${b.firstName} ${b.lastName}`;
          break;
        case 'email':
          aValue = a.email;
          bValue = b.email;
          break;
        case 'joinDate':
          aValue = new Date(a.joinDate);
          bValue = new Date(b.joinDate);
          break;
        case 'lastLogin':
          aValue = a.lastLogin ? new Date(a.lastLogin) : new Date(0);
          bValue = b.lastLogin ? new Date(b.lastLogin) : new Date(0);
          break;
        case 'projectsCount':
          aValue = a.projectsCount;
          bValue = b.projectsCount;
          break;
        default:
          aValue = a.firstName;
          bValue = b.firstName;
      }

      if (aValue < bValue) return this.filters.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredUsers = filtered;
    this.filters.currentPage = 1; // Reset to first page when filtering
  }

  // Pagination
  get paginatedUsers(): User[] {
    const start = (this.filters.currentPage - 1) * this.filters.itemsPerPage;
    const end = start + this.filters.itemsPerPage;
    return this.filteredUsers.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.filters.itemsPerPage);
  }

  get pageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // User Actions
  viewUser(user: User): void {
    this.router.navigate(['/users', user.id]);
  }

  editUser(user: User): void {
    this.editingUser = { ...user };
    this.isAddingNewUser = false;
    this.showUserModal = true;
  }

  deleteUser(user: User): void {
    this.userToDelete = user;
    this.showDeleteConfirm = true;
  }

  confirmDelete(): void {
    if (this.userToDelete) {
      this.users = this.users.filter(u => u.id !== this.userToDelete!.id);
      this.saveUsers();
      this.applyFilters();
      this.calculateStats();
      this.showDeleteConfirm = false;
      this.userToDelete = null;
    }
  }

  toggleUserStatus(user: User): void {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    const userIndex = this.users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      this.users[userIndex].status = newStatus;
      this.saveUsers();
      this.applyFilters();
      this.calculateStats();
    }
  }

  // New User Methods
  addNewUser(): void {
    this.resetNewUserForm();
    this.isAddingNewUser = true;
    this.showUserModal = true;
  }

  saveNewUser(): void {
    if (!this.validateNewUser()) {
      return;
    }

    const newUser: User = {
      id: this.generateUserId(),
      firstName: this.newUser.firstName,
      lastName: this.newUser.lastName,
      email: this.newUser.email,
      phone: this.newUser.phone,
      role: this.newUser.role,
      status: 'pending', // Yeni kullanıcılar beklemede başlar
      avatar: this.generateAvatar(this.newUser.firstName, this.newUser.lastName),
      department: this.newUser.department,
      position: this.newUser.position,
      joinDate: new Date().toISOString().split('T')[0],
      projectsCount: 0,
      tasksCount: 0,
      permissions: this.getDefaultPermissions(this.newUser.role),
      location: this.newUser.location,
      timezone: 'Europe/Istanbul',
      skills: this.parseSkills(),
      bio: this.newUser.bio,
      socialLinks: {
        linkedin: this.newUser.socialLinks?.linkedin || '',
        github: this.newUser.socialLinks?.github || '',
        twitter: this.newUser.socialLinks?.twitter || ''
      },
      settings: {
        notifications: true,
        darkMode: false,
        language: 'tr'
      }
    };

    this.users.push(newUser);
    this.saveUsers();
    this.applyFilters();
    this.calculateStats();
    this.showUserModal = false;
    this.resetNewUserForm();

    console.log('Yeni kullanıcı eklendi:', newUser);
  }

  private validateNewUser(): boolean {
    if (!this.newUser.firstName.trim()) {
      alert('Ad alanı zorunludur');
      return false;
    }
    if (!this.newUser.lastName.trim()) {
      alert('Soyad alanı zorunludur');
      return false;
    }
    if (!this.newUser.email.trim()) {
      alert('Email alanı zorunludur');
      return false;
    }
    if (!this.isValidEmail(this.newUser.email)) {
      alert('Geçerli bir email adresi giriniz');
      return false;
    }
    if (this.users.some(u => u.email === this.newUser.email)) {
      alert('Bu email adresi zaten kullanılıyor');
      return false;
    }
    return true;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private generateUserId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private generateAvatar(firstName: string, lastName: string): string {
    const colors = ['667eea', '764ba2', '2ecc71', 'e74c3c', 'f56565', '9f7aea'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    return `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=${color}&color=fff`;
  }

  private getDefaultPermissions(role: string): string[] {
    switch (role) {
      case 'admin':
        return ['all'];
      case 'manager':
        return ['projects.read', 'projects.write', 'users.read', 'tasks.read', 'tasks.write'];
      case 'developer':
        return ['projects.read', 'projects.write', 'tasks.read', 'tasks.write'];
      case 'designer':
        return ['projects.read', 'designs.read', 'designs.write'];
      case 'client':
        return ['projects.read'];
      default:
        return ['projects.read'];
    }
  }

  private parseSkills(): string[] {
    return this.skillsInput
      .split(',')
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0);
  }

  private resetNewUserForm(): void {
    this.newUser = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'developer',
      department: '',
      position: '',
      location: '',
      skills: [],
      bio: '',
      socialLinks: {
        linkedin: '',
        github: '',
        twitter: ''
      }
    };
    this.skillsInput = '';
  }

  closeUserModal(): void {
    this.showUserModal = false;
    this.editingUser = null;
    this.isAddingNewUser = false;
    this.resetNewUserForm();
  }

  // Bulk Actions
  toggleUserSelection(userId: string): void {
    if (this.selectedUsers.has(userId)) {
      this.selectedUsers.delete(userId);
    } else {
      this.selectedUsers.add(userId);
    }
    this.showBulkActions = this.selectedUsers.size > 0;
  }

  toggleAllSelection(): void {
    if (this.selectedUsers.size === this.paginatedUsers.length) {
      this.selectedUsers.clear();
    } else {
      this.paginatedUsers.forEach(user => this.selectedUsers.add(user.id));
    }
    this.showBulkActions = this.selectedUsers.size > 0;
  }

  bulkAction(action: 'activate' | 'deactivate' | 'delete'): void {
    const selectedUserIds = Array.from(this.selectedUsers);
    
    switch (action) {
      case 'activate':
        this.users.forEach(user => {
          if (selectedUserIds.includes(user.id)) {
            user.status = 'active';
          }
        });
        break;
      case 'deactivate':
        this.users.forEach(user => {
          if (selectedUserIds.includes(user.id)) {
            user.status = 'inactive';
          }
        });
        break;
      case 'delete':
        this.users = this.users.filter(user => !selectedUserIds.includes(user.id));
        break;
    }

    this.selectedUsers.clear();
    this.showBulkActions = false;
    this.saveUsers();
    this.applyFilters();
    this.calculateStats();
  }

  // Utility methods
  getRoleLabel(role: string): string {
    const option = this.roleOptions.find(r => r.value === role);
    return option ? option.label : role;
  }

  getRoleColor(role: string): string {
    const option = this.roleOptions.find(r => r.value === role);
    return option ? option.color : '#718096';
  }

  getStatusLabel(status: string): string {
    const option = this.statusOptions.find(s => s.value === status);
    return option ? option.label : status;
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(s => s.value === status);
    return option ? option.color : '#718096';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('tr-TR');
  }

  exportUsers(): void {
    if (this.users.length === 0) {
      alert('Export edilecek kullanıcı bulunamadı');
      return;
    }
    console.log('Kullanıcılar export ediliyor...');
    // TODO: CSV/Excel export işlevi
  }

  importUsers(): void {
    console.log('Kullanıcı import modalı açılacak...');
    // TODO: Bulk import modalı
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      role: '',
      status: '',
      department: '',
      sortBy: 'name',
      sortOrder: 'asc',
      itemsPerPage: 10,
      currentPage: 1
    };
    this.applyFilters();
  }

  clearAllUsers(): void {
    if (confirm('Tüm kullanıcıları silmek istediğinizden emin misiniz?')) {
      this.users = [];
      localStorage.removeItem('projehub_users');
      this.applyFilters();
      this.calculateStats();
    }
  }

  // Template için Math metodları
  mathMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  mathCeil(value: number): number {
    return Math.ceil(value);
  }
}