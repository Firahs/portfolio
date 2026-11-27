'use client';

import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  User,
  Users,
  EyeOff,
  FolderGit2,
  BookOpen,
  GraduationCap,
  Award,
  Cpu,
  Trophy,
  Image as ImageIcon,
  FileText,
  BarChart3,
  Mail,
  ShieldCheck,
  History,
  LogOut,
  ExternalLink,
  Plus,
  Edit2,
  Trash2,
  Search,
  Check,
  AlertCircle,
  Save,
  X,
  RefreshCw,
  Eye,
  KeyRound,
  ShieldAlert,
  BookCheck,
  Layers,
  Clock,
  Sparkles,
  FileDown,
  SlidersHorizontal,
  ArrowUpRight,
  CheckCircle2,
  UploadCloud,
  CheckSquare,
  Square,
  Filter,
  Camera,
  MapPin,
  Star,
  Loader2,
  Menu,
} from 'lucide-react';
import FileUpload from './FileUpload';
import ProfileImageManager from './ProfileImageManager';

interface AdminDashboardProps {
  user: {
    id: string;
    username: string;
    role: string;
    mfa_enabled: boolean;
  };
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Overview data
  const [overview, setOverview] = useState<any>(null);

  // Tab Data States
  const [profileData, setProfileData] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [research, setResearch] = useState<any[]>([]);
  const [researchSettings, setResearchSettings] = useState<any>({
    scholarUrl: '',
    scholarEnabled: true,
    scholarButtonText: 'Google Scholar Profile',
    featuredResearchLimit: 4,
    featuredPublicationsLimit: 2,
  });
  const [researchSubTab, setResearchSubTab] = useState<'overview' | 'research' | 'scholar'>('overview');
  const [researchSearch, setResearchSearch] = useState('');
  const [researchStatusFilter, setResearchStatusFilter] = useState('All');
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingModal, setSavingModal] = useState(false);
  const [savingStats, setSavingStats] = useState(false);
  const [education, setEducation] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [techStack, setTechStack] = useState<any[]>([]);
  const [currentlyExploring, setCurrentlyExploring] = useState<string[]>([]);
  // Skills & Tech Stack Module States
  const [skillsSubTab, setSkillsSubTab] = useState<'domains' | 'matrix' | 'tech' | 'exploring' | 'settings'>('domains');
  const [skillMatrixProfiles, setSkillMatrixProfiles] = useState<any[]>([]);
  const [skillsetSettings, setSkillsetSettings] = useState<any>({
    matrixEnabled: true,
    domainsEnabled: true,
    techStackEnabled: true,
    exploringEnabled: true,
    defaultProfileId: 'foundational',
  });
  const [savingSkillSettings, setSavingSkillSettings] = useState(false);
  const [newExploringItem, setNewExploringItem] = useState('');
  const [achievements, setAchievements] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [galleryCategories, setGalleryCategories] = useState<any[]>([]);
  const [gallerySubTab, setGallerySubTab] = useState<'photos' | 'categories'>('photos');
  const [gallerySearch, setGallerySearch] = useState<string>('');
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('All');
  const [gallerySortBy, setGallerySortBy] = useState<'order' | 'date_desc' | 'title'>('order');
  const [selectedGalleryIds, setSelectedGalleryIds] = useState<string[]>([]);
  const [bulkUploadModalOpen, setBulkUploadModalOpen] = useState<boolean>(false);
  const [bulkUploadCategory, setBulkUploadCategory] = useState<string>('Personal');
  const [bulkUploading, setBulkUploading] = useState<boolean>(false);
  const [bulkUploadFiles, setBulkUploadFiles] = useState<File[]>([]);
  const [bulkUploadProgress, setBulkUploadProgress] = useState<string>('');
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [blogSearch, setBlogSearch] = useState<string>('');
  const [blogCategoryFilter, setBlogCategoryFilter] = useState<string>('All');
  const [stats, setStats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<string>(''); // 'project', 'research', etc.
  const [editingItem, setEditingItem] = useState<any>(null);

  // Password / Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mfaData, setMfaData] = useState<any>(null);
  const [mfaToken, setMfaToken] = useState('');

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Initial Data Load
  const fetchOverview = async () => {
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTabData = async (tab: string) => {
    setLoading(true);
    try {
      if (tab === 'dashboard') {
        await fetchOverview();
      } else if (tab === 'profile') {
        const res = await fetch('/api/admin/profile');
        if (res.ok) setProfileData(await res.json());
      } else if (tab === 'projects') {
        const res = await fetch('/api/admin/projects');
        if (res.ok) setProjects(await res.json());
      } else if (tab === 'research') {
        const [resResearch, resSettings] = await Promise.all([
          fetch('/api/admin/research'),
          fetch('/api/admin/research-settings'),
        ]);
        if (resResearch.ok) setResearch(await resResearch.json());
        if (resSettings.ok) setResearchSettings(await resSettings.json());
      } else if (tab === 'education') {
        const res = await fetch('/api/admin/education');
        if (res.ok) setEducation(await res.json());
      } else if (tab === 'certifications') {
        const res = await fetch('/api/admin/certifications');
        if (res.ok) setCertifications(await res.json());
      } else if (tab === 'skills') {
        const [resSkills, resTech, resMatrix, resSettings] = await Promise.all([
          fetch('/api/admin/skills'),
          fetch('/api/admin/tech-stack'),
          fetch('/api/admin/skill-matrix'),
          fetch('/api/admin/skillset-settings'),
        ]);
        if (resSkills.ok) setSkills(await resSkills.json());
        if (resTech.ok) {
          const techData = await resTech.json();
          setTechStack(techData.techStack || []);
          setCurrentlyExploring(techData.currentlyExploring || []);
        }
        if (resMatrix.ok) setSkillMatrixProfiles(await resMatrix.json());
        if (resSettings.ok) setSkillsetSettings(await resSettings.json());
      } else if (tab === 'achievements') {
        const res = await fetch('/api/admin/achievements');
        if (res.ok) setAchievements(await res.json());
      } else if (tab === 'activities') {
        const res = await fetch('/api/admin/activities');
        if (res.ok) setActivities(await res.json());
      } else if (tab === 'gallery') {
        const [resGal, resCats] = await Promise.all([
          fetch('/api/admin/gallery'),
          fetch('/api/admin/gallery/categories'),
        ]);
        if (resGal.ok) setGallery(await resGal.json());
        if (resCats.ok) setGalleryCategories(await resCats.json());
      } else if (tab === 'blog') {
        const res = await fetch('/api/admin/blog');
        if (res.ok) setBlogPosts(await res.json());
      } else if (tab === 'stats') {
        const res = await fetch('/api/admin/stats');
        if (res.ok) setStats(await res.json());
      } else if (tab === 'messages') {
        const res = await fetch('/api/admin/messages');
        if (res.ok) setMessages(await res.json());
      } else if (tab === 'logs') {
        const res = await fetch('/api/admin/audit-logs');
        if (res.ok) setAuditLogs(await res.json());
      }
    } catch {
      showToast('error', `Failed to load ${tab} data`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTabData(activeTab);
  }, [activeTab]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    onLogout();
  };

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (res.ok) {
        showToast('success', 'Profile & Hero settings saved and published!');
      } else {
        const err = await res.json().catch(() => ({}));
        showToast('error', err.error || 'Failed to update profile');
      }
    } catch {
      showToast('error', 'Error updating profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Generic Delete Handler
  const handleDeleteItem = async (endpoint: string, id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('success', `Deleted "${name}"`);
        fetchTabData(activeTab);
      } else {
        showToast('error', 'Delete operation failed');
      }
    } catch {
      showToast('error', 'Error deleting item');
    }
  };

  // Bulk Delete Gallery Handler
  const handleBulkDeleteGallery = async () => {
    if (selectedGalleryIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedGalleryIds.length} selected photos? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedGalleryIds }),
      });
      if (res.ok) {
        showToast('success', `Deleted ${selectedGalleryIds.length} photos`);
        setSelectedGalleryIds([]);
        fetchTabData('gallery');
      } else {
        showToast('error', 'Failed to delete selected photos');
      }
    } catch {
      showToast('error', 'Error performing bulk delete');
    }
  };

  // Safe Category Delete Handler
  const handleDeleteCategory = async (cat: any) => {
    const photoCount = cat.photo_count ?? 0;
    const msg = photoCount > 0
      ? `Category "${cat.name}" has ${photoCount} associated photos. Deleting it will safely reassign those photos to "Personal". Proceed?`
      : `Are you sure you want to delete category "${cat.name}"?`;
    if (!confirm(msg)) return;

    try {
      const res = await fetch(`/api/admin/gallery/categories?id=${encodeURIComponent(cat.id)}&reassignTo=Personal`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('success', `Deleted category "${cat.name}"`);
        fetchTabData('gallery');
      } else {
        showToast('error', 'Failed to delete category');
      }
    } catch {
      showToast('error', 'Error deleting category');
    }
  };

  // Bulk Upload Gallery Photos Handler
  const handleExecuteBulkUpload = async () => {
    if (bulkUploadFiles.length === 0) {
      showToast('error', 'Please select at least one image file');
      return;
    }
    setBulkUploading(true);
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < bulkUploadFiles.length; i++) {
      const file = bulkUploadFiles[i];
      setBulkUploadProgress(`Uploading ${i + 1} of ${bulkUploadFiles.length}: ${file.name}...`);
      try {
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          failCount++;
          continue;
        }

        const uploadData = await uploadRes.json();
        const imageUrl = uploadData.url;

        // Clean title from filename
        const cleanTitle = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (char) => char.toUpperCase());

        const createRes = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: cleanTitle,
            category: bulkUploadCategory || 'Personal',
            src: imageUrl,
            caption: '',
            date: new Date().getFullYear().toString(),
            location: '',
            featured: 0,
            order_index: (gallery.length || 0) + i,
            is_published: 1,
          }),
        });

        if (createRes.ok) {
          successCount++;
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }
    }

    setBulkUploading(false);
    setBulkUploadProgress('');
    setBulkUploadFiles([]);
    setBulkUploadModalOpen(false);

    if (successCount > 0) {
      showToast('success', `Successfully uploaded ${successCount} photo${successCount > 1 ? 's' : ''}!`);
      fetchTabData('gallery');
    }
    if (failCount > 0) {
      showToast('error', `Failed to upload ${failCount} photo${failCount > 1 ? 's' : ''}`);
    }
  };

  // Generic Save Modal
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingModal(true);
    let endpoint = '';
    const isEdit = Boolean(editingItem?.id && !editingItem._isNew);

    if (modalType === 'project') endpoint = '/api/admin/projects';
    else if (modalType === 'research') endpoint = '/api/admin/research';
    else if (modalType === 'education') endpoint = '/api/admin/education';
    else if (modalType === 'certification') endpoint = '/api/admin/certifications';
    else if (modalType === 'skill') endpoint = '/api/admin/skills';
    else if (modalType === 'matrix-profile') endpoint = '/api/admin/skill-matrix';
    else if (modalType === 'tech-item') {
      let updated = [...techStack];
      if (isEdit) {
        updated = updated.map((t) => (t.id === editingItem.id ? editingItem : t));
      } else {
        const newId = `tech-${Date.now()}`;
        updated.push({ ...editingItem, id: newId, order_index: updated.length });
      }
      setTechStack(updated);
      try {
        await fetch('/api/admin/tech-stack', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ techStack: updated, currentlyExploring }),
        });
        showToast('success', isEdit ? 'Technology updated!' : 'Technology added!');
        setModalOpen(false);
        setEditingItem(null);
        fetchTabData('skills');
      } catch {
        showToast('error', 'Failed to save technology');
      } finally {
        setSavingModal(false);
      }
      return;
    }
    else if (modalType === 'achievement') endpoint = '/api/admin/achievements';
    else if (modalType === 'activity') endpoint = '/api/admin/activities';
    else if (modalType === 'gallery') endpoint = '/api/admin/gallery';
    else if (modalType === 'gallery-category') endpoint = '/api/admin/gallery/categories';
    else if (modalType === 'blog') endpoint = '/api/admin/blog';

    try {
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });

      if (res.ok) {
        showToast('success', isEdit ? 'Item updated successfully!' : 'Item created successfully!');
        setModalOpen(false);
        setEditingItem(null);
        fetchTabData(activeTab);
      } else {
        const data = await res.json();
        showToast('error', data.error || 'Failed to save item');
      }
    } catch {
      showToast('error', 'Error saving item');
    } finally {
      setSavingModal(false);
    }
  };

  // Research Settings Save Handler
  const handleSaveResearchSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/research-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(researchSettings),
      });
      if (res.ok) {
        showToast('success', 'Research & Google Scholar settings saved!');
        const data = await res.json();
        if (data.settings) setResearchSettings(data.settings);
      } else {
        showToast('error', 'Failed to save settings');
      }
    } catch {
      showToast('error', 'Error saving settings');
    } finally {
      setSavingSettings(false);
    }
  };

  // Toggle Featured Research
  const handleToggleFeaturedResearch = async (item: any) => {
    const updated = { ...item, featured: !item.featured };
    try {
      const res = await fetch('/api/admin/research', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        showToast('success', `Research ${updated.featured ? 'marked as featured' : 'removed from featured'}!`);
        fetchTabData('research');
      }
    } catch {
      showToast('error', 'Failed to toggle featured status');
    }
  };

  // Skillset Settings Save Handler
  const handleSaveSkillsetSettings = async () => {
    setSavingSkillSettings(true);
    try {
      const res = await fetch('/api/admin/skillset-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skillsetSettings),
      });
      if (res.ok) {
        showToast('success', 'Skillset settings saved successfully!');
        fetchTabData('skills');
      } else {
        showToast('error', 'Failed to save settings');
      }
    } catch {
      showToast('error', 'Failed to save settings');
    } finally {
      setSavingSkillSettings(false);
    }
  };

  // Add / Delete Currently Exploring Item
  const handleAddExploringItem = async () => {
    if (!newExploringItem.trim()) return;
    const updated = [...currentlyExploring, newExploringItem.trim()];
    setCurrentlyExploring(updated);
    setNewExploringItem('');
    try {
      await fetch('/api/admin/tech-stack', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ techStack, currentlyExploring: updated }),
      });
      showToast('success', 'Added to currently exploring!');
    } catch {
      showToast('error', 'Failed to add exploring item');
    }
  };

  const handleDeleteExploringItem = async (index: number) => {
    const updated = currentlyExploring.filter((_, idx) => idx !== index);
    setCurrentlyExploring(updated);
    try {
      await fetch('/api/admin/tech-stack', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ techStack, currentlyExploring: updated }),
      });
      showToast('success', 'Topic removed!');
    } catch {
      showToast('error', 'Failed to remove topic');
    }
  };

  // Delete Tech Item
  const handleDeleteTechItem = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from Tech Stack?`)) return;
    const updated = techStack.filter((t) => t.id !== id);
    setTechStack(updated);
    try {
      await fetch('/api/admin/tech-stack', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ techStack: updated, currentlyExploring }),
      });
      showToast('success', `Removed "${name}" from Tech Stack!`);
    } catch {
      showToast('error', 'Failed to remove technology');
    }
  };

  // Password Change Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('error', 'New passwords do not match');
      return;
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('success', 'Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        showToast('error', data.error || 'Failed to change password');
      }
    } catch {
      showToast('error', 'Error changing password');
    }
  };

  // MFA Setup Handler
  const handleSetupMfa = async () => {
    try {
      const res = await fetch('/api/auth/mfa');
      if (res.ok) {
        const data = await res.json();
        setMfaData(data);
      }
    } catch {
      showToast('error', 'Failed to generate MFA secret');
    }
  };

  const handleVerifyMfa = async (action: 'enable' | 'disable') => {
    try {
      const res = await fetch('/api/auth/mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          secret: mfaData?.secret,
          token: mfaToken,
        }),
      });
      if (res.ok) {
        showToast('success', action === 'enable' ? 'MFA Activated!' : 'MFA Disabled');
        setMfaData(null);
        setMfaToken('');
        // Refresh page or user state
      } else {
        const data = await res.json();
        showToast('error', data.error || 'MFA operation failed');
      }
    } catch {
      showToast('error', 'Error processing MFA');
    }
  };

  // Message Delete
  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    try {
      const res = await fetch(`/api/admin/messages?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('success', 'Message deleted');
        fetchTabData('messages');
      }
    } catch {
      showToast('error', 'Failed to delete message');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'research', label: 'Research Management', icon: BookOpen },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'skills', label: 'Skillset & Tech', icon: Cpu },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'activities', label: 'Activities & Leadership', icon: Users },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'blog', label: 'Blog Posts', icon: FileText },
    { id: 'stats', label: 'Statistics', icon: BarChart3 },
    {
      id: 'messages',
      label: 'Messages',
      icon: Mail,
      badge: overview?.counts?.unreadMessages > 0 ? overview.counts.unreadMessages : undefined,
    },
    { id: 'settings', label: 'Security & Settings', icon: ShieldCheck },
    { id: 'logs', label: 'Audit Trail', icon: History },
  ];

  return (
    <div className="min-h-screen bg-[#080909] text-white flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-200">
          <div
            className={`flex items-center gap-2 font-mono text-xs ${
              toast.type === 'success'
                ? 'bg-[#102010] text-[#D7FF00] border-[#D7FF00]/40'
                : 'bg-red-950 text-red-300 border-red-500/50'
            } px-3 py-2 rounded`}
          >
            {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Admin Header */}
      <header className="h-14 border-b border-[#303030] bg-[#0c0d0d] flex items-center justify-between px-4 sm:px-6 z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-1.5 rounded bg-[#111313] border border-[#303030] text-[#A5A5A5] hover:text-[#D7FF00] hover:border-[#D7FF00]/50 transition-colors"
            aria-label="Toggle admin navigation"
          >
            {mobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D7FF00] shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
            <span className="font-mono text-sm font-extrabold text-white tracking-wider">
              PORTFOLIO CMS
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#A5A5A5] hidden sm:inline-block">
            /mr_m33k
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] transition-colors"
          >
            <span>Live Portfolio</span>
            <ExternalLink size={13} />
          </a>

          <div className="h-4 w-[1px] bg-[#303030]" />

          <div className="flex items-center gap-2 text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="hidden sm:inline font-semibold">{user.username}</span>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 text-[#777777] hover:text-red-400 hover:bg-[#161818] rounded transition-colors"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Admin Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Sidebar Backdrop */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation (Slide-out drawer on mobile, static on lg+) */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-[#303030] bg-[#0c0d0d] flex flex-col justify-between overflow-y-auto flex-shrink-0 transform transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="py-4 px-2 sm:px-3 space-y-1">
            <div className="px-3 pb-2 text-[10px] font-mono text-[#777777] uppercase tracking-wider font-semibold flex items-center justify-between">
              <span>Management Modules</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="lg:hidden text-[#777777] hover:text-white p-1"
                aria-label="Close sidebar"
              >
                <X size={14} />
              </button>
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 lg:py-2 rounded text-xs font-mono transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                      : 'text-[#A5A5A5] hover:text-white hover:bg-[#161818]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon size={16} className={isActive ? 'text-black' : 'text-[#D7FF00]'} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-[#303030] text-[10px] font-mono text-[#555555]">
            <div>CyberSecurity CMS v2.0</div>
            <div>Secure WAL SQLite Engine</div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-[#080909] overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Top Bar with Refresh & Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#303030]">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight capitalize flex items-center gap-2">
                <span>{activeTab.replace('-', ' ')}</span>
                {loading && <RefreshCw size={16} className="animate-spin text-[#D7FF00]" />}
              </h2>
              <p className="text-xs font-mono text-[#777777] mt-0.5">
                Manage, configure and dynamically persist your portfolio state.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchTabData(activeTab)}
                className="px-3 py-1.5 bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded text-xs font-mono text-[#A5A5A5] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </button>

              {/* Add New Button for relevant tabs */}
              {['projects', 'research', 'education', 'certifications', 'skills', 'achievements', 'activities', 'gallery', 'blog'].includes(activeTab) && (
                <button
                  onClick={() => {
                    let initialItem: any = { _isNew: true };
                    if (activeTab === 'certifications') {
                      initialItem = {
                        _isNew: true,
                        category: 'Offensive Security',
                        featured: true,
                        order_index: (certifications.length || 0) + 1,
                      };
                    } else if (activeTab === 'education') {
                      initialItem = {
                        _isNew: true,
                        status: 'Ongoing',
                        coursework: [],
                        order_index: (education.length || 0) + 1,
                      };
                    } else if (activeTab === 'research') {
                      initialItem = {
                        _isNew: true,
                        domain: 'Cybersecurity',
                        status: 'Ongoing',
                        date: '2024 — Present',
                        affiliation: 'Islamic University',
                        featured: true,
                        order_index: (research.length || 0) + 1,
                      };
                    } else if (activeTab === 'achievements') {
                      initialItem = {
                        _isNew: true,
                        title: '',
                        organization: '',
                        role: '',
                        badge: '1st Place',
                        date: new Date().getFullYear().toString(),
                        category: 'CTF Competition',
                        description: '',
                        org_logo: '',
                        image_url: '',
                        certificate_url: '',
                        order_index: achievements.length || 0,
                        is_visible: 1,
                      };
                    } else if (activeTab === 'activities') {
                      initialItem = {
                        _isNew: true,
                        title: '',
                        organization: '',
                        role: '',
                        duration: `${new Date().getFullYear()} — Present`,
                        description: '',
                        org_logo: '',
                        image_url: '',
                        website_url: '',
                        badge: 'Executive Member',
                        order_index: activities.length || 0,
                        is_visible: 1,
                      };
                    } else if (activeTab === 'gallery') {
                      if (gallerySubTab === 'categories') {
                        setModalType('gallery-category');
                        setEditingItem({
                          _isNew: true,
                          name: '',
                          slug: '',
                          icon: 'ImageIcon',
                          order_index: galleryCategories.length || 0,
                        });
                        setModalOpen(true);
                        return;
                      } else {
                        initialItem = {
                          _isNew: true,
                          title: '',
                          category: galleryCategories[0]?.name || 'Personal',
                          src: '',
                          caption: '',
                          date: new Date().getFullYear().toString(),
                          location: '',
                          featured: 0,
                          order_index: gallery.length || 0,
                          is_published: 1,
                        };
                      }
                    } else if (activeTab === 'blog') {
                      initialItem = {
                        _isNew: true,
                        title: '',
                        slug: '',
                        category: 'Web Security',
                        summary: '',
                        content: [],
                        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                        read_time: '5 min read',
                        tags: ['Security', 'Research'],
                        status: 'published',
                        featured: 0,
                        featured_image: '',
                        external_url: '',
                        order_index: blogPosts.length || 0,
                      };
                    }
                    const singular =
                      activeTab === 'certifications' ? 'certification' :
                      activeTab === 'activities' ? 'activity' :
                      activeTab === 'achievements' ? 'achievement' :
                      activeTab === 'education' ? 'education' :
                      activeTab === 'gallery' ? 'gallery' :
                      activeTab === 'blog' ? 'blog' :
                      activeTab.slice(0, -1);
                    setModalType(singular);
                    setEditingItem(initialItem);
                    setModalOpen(true);
                  }}
                  className="px-4 py-1.5 bg-[#D7FF00] hover:bg-[#cbf500] text-black font-extrabold text-xs font-mono rounded flex items-center gap-1.5 shadow-[0_0_12px_rgba(215,255,0,0.3)] transition-all cursor-pointer"
                >
                  <Plus size={15} strokeWidth={3} />
                  <span>
                    {activeTab === 'research'
                      ? 'Add Research'
                      : activeTab === 'achievements'
                      ? 'Add Achievement'
                      : activeTab === 'activities'
                      ? 'Add Activity'
                      : activeTab === 'gallery' && gallerySubTab === 'categories'
                      ? 'Add Category'
                      : activeTab === 'gallery'
                      ? 'Add Photo'
                      : activeTab === 'blog'
                      ? 'Add Article'
                      : 'Add New'}
                  </span>
                </button>
              )}

              {/* Bulk Upload Button for Gallery */}
              {activeTab === 'gallery' && gallerySubTab === 'photos' && (
                <button
                  type="button"
                  onClick={() => setBulkUploadModalOpen(true)}
                  className="px-3.5 py-1.5 bg-[#161818] border border-[#303030] hover:border-[#D7FF00]/50 rounded text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UploadCloud size={14} className="text-[#D7FF00]" />
                  <span>Bulk Upload</span>
                </button>
              )}
            </div>
          </div>

          {/* ================= TAB: DASHBOARD OVERVIEW ================= */}
          {activeTab === 'dashboard' && overview && (
            <div className="space-y-6">
              {/* Metric Counters Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
                {[
                  { label: 'Projects', val: overview.counts.projects, icon: FolderGit2 },
                  { label: 'Research', val: overview.counts.research, icon: BookOpen },
                  { label: 'Certifications', val: overview.counts.certifications, icon: Award },
                  { label: 'Blog Posts', val: overview.counts.blog, icon: FileText },
                  { label: 'Achievements', val: overview.counts.achievements, icon: Trophy },
                  { label: 'Activities', val: overview.counts.activities ?? 0, icon: Users },
                  { label: 'Unread Msgs', val: overview.counts.unreadMessages, icon: Mail, alert: overview.counts.unreadMessages > 0 },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={i}
                      className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Icon size={18} className="text-[#D7FF00]" />
                        {stat.alert && (
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        )}
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                        {stat.val}
                      </div>
                      <div className="text-xs text-[#A5A5A5] font-mono mt-1">{stat.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Recent System Activity / Audit Trail */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <History size={16} className="text-[#D7FF00]" />
                    <span>Recent Admin &amp; Content Updates</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('logs')}
                    className="text-xs font-mono text-[#D7FF00] hover:underline"
                  >
                    View All Audit Logs &rarr;
                  </button>
                </div>

                <div className="divide-y divide-[#202020]">
                  {overview.recentUpdates?.map((log: any, idx: number) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00]" />
                        <span className="text-white font-bold">{log.action}</span>
                        <span className="text-[#777777]">&bull;</span>
                        <span className="text-[#A5A5A5] truncate max-w-[280px] sm:max-w-md">
                          {log.details}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#777777] flex-shrink-0">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: PROFILE EDITOR ================= */}
          {activeTab === 'profile' && profileData && (
            <form onSubmit={handleSaveProfile} className="space-y-6 max-w-4xl">
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 sm:p-6 space-y-5">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
                  1. Identity, Hero Display Name &amp; Titles
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Hero First Name</label>
                    <input
                      type="text"
                      value={profileData.first_name || ''}
                      onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
                      placeholder="MD."
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Hero Middle Name (Accent)</label>
                    <input
                      type="text"
                      value={profileData.middle_name || ''}
                      onChange={(e) => setProfileData({ ...profileData, middle_name: e.target.value })}
                      placeholder="SHORIF"
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-[#D7FF00] focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Hero Last Name</label>
                    <input
                      type="text"
                      value={profileData.last_name || ''}
                      onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
                      placeholder="MIA"
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name || ''}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Eyebrow Tag</label>
                    <input
                      type="text"
                      value={profileData.eyebrow || ''}
                      onChange={(e) => setProfileData({ ...profileData, eyebrow: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Professional Title</label>
                    <input
                      type="text"
                      value={profileData.title || ''}
                      onChange={(e) => setProfileData({ ...profileData, title: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Hero Tagline / Quote</label>
                  <textarea
                    rows={2}
                    value={profileData.tagline || ''}
                    onChange={(e) => setProfileData({ ...profileData, tagline: e.target.value })}
                    className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                      Floating Terminal (`whoami`) Lines (One per line)
                    </label>
                    <textarea
                      rows={4}
                      value={
                        Array.isArray(profileData.terminal_lines) && profileData.terminal_lines.length > 0
                          ? profileData.terminal_lines.join('\n')
                          : ''
                      }
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          terminal_lines: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      placeholder={'Security Researcher\nCTF Player\nOpen Source Enthusiast\nAlways Learning'}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                      Hero Sticky Note Focus Areas (One per line)
                    </label>
                    <textarea
                      rows={4}
                      value={
                        Array.isArray(profileData.focus_areas) && profileData.focus_areas.length > 0
                          ? profileData.focus_areas.join('\n')
                          : ''
                      }
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          focus_areas: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      placeholder={'VAPT\nWEB SECURITY\nDFIR\nBUG BOUNTY\nRESEARCH\nCTF'}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>
              </div>

              {/* Dedicated Profile Image Management */}
              <ProfileImageManager
                currentPortrait={profileData.portrait || '/images/portrait.png'}
                onUpdate={(url) => setProfileData({ ...profileData, portrait: url })}
                onSaveProfile={async () => {
                  try {
                    const res = await fetch('/api/admin/profile', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(profileData),
                    });
                    if (res.ok) {
                      showToast('success', 'Profile image saved and published!');
                    }
                  } catch (e) {
                    showToast('error', 'Error saving profile image');
                  }
                }}
                showToast={showToast}
              />

              {/* Curriculum Vitae Document */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 sm:p-6 space-y-4">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
                  3. Curriculum Vitae (PDF)
                </h3>
                <FileUpload
                  label="Downloadable CV Document (PDF file)"
                  currentValue={profileData.cv_url}
                  onUploaded={(url) => setProfileData({ ...profileData, cv_url: url })}
                  accept="application/pdf"
                  hint="PDF Document (Max 5MB)"
                />
              </div>

              {/* Contact & Socials */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 sm:p-6 space-y-5">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
                  4. Contact Information &amp; Social Links
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Email</label>
                    <input
                      type="text"
                      value={profileData.email || ''}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Phone</label>
                    <input
                      type="text"
                      value={profileData.phone || ''}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Location</label>
                    <input
                      type="text"
                      value={profileData.location || ''}
                      onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">GitHub URL</label>
                    <input
                      type="text"
                      value={profileData.github || ''}
                      onChange={(e) => setProfileData({ ...profileData, github: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">LinkedIn URL</label>
                    <input
                      type="text"
                      value={profileData.linkedin || ''}
                      onChange={(e) => setProfileData({ ...profileData, linkedin: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">TryHackMe Profile</label>
                    <input
                      type="text"
                      value={profileData.tryhackme || ''}
                      onChange={(e) => setProfileData({ ...profileData, tryhackme: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Personal Website</label>
                    <input
                      type="text"
                      value={profileData.website || ''}
                      onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>
              </div>

              {/* About Section Texts */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 sm:p-6 space-y-5">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
                  4. About Me Story &amp; Philosophy
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">About Subheading</label>
                    <input
                      type="text"
                      value={profileData.about_subheading || ''}
                      onChange={(e) => setProfileData({ ...profileData, about_subheading: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Working Philosophy</label>
                    <input
                      type="text"
                      value={profileData.about_philosophy || ''}
                      onChange={(e) => setProfileData({ ...profileData, about_philosophy: e.target.value })}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                    About Description Paragraphs (One per line)
                  </label>
                  <textarea
                    rows={5}
                    value={Array.isArray(profileData.about_description) ? profileData.about_description.join('\n\n') : profileData.about_description || ''}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        about_description: e.target.value.split('\n\n').filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 bg-[#D7FF00] hover:bg-[#cbf500] text-black font-extrabold text-xs font-mono rounded flex items-center gap-2 shadow-[0_0_14px_rgba(215,255,0,0.3)] transition-all cursor-pointer disabled:opacity-60"
              >
                {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          )}

          {/* ================= TAB: PROJECTS ================= */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00]">
                          {proj.category}
                        </span>
                        {proj.featured && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D7FF00]/10 text-[#D7FF00] font-bold">
                            FEATURED
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-white text-sm line-clamp-1">{proj.title}</h4>
                      <p className="text-xs text-[#A5A5A5] mt-1 line-clamp-2">{proj.description}</p>
                    </div>

                    <div className="pt-4 border-t border-[#202020] mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-[#777777]">
                        {proj.tech_stack?.length || 0} tech tags
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setModalType('project');
                            setEditingItem(proj);
                            setModalOpen(true);
                          }}
                          className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] rounded hover:bg-[#161818]"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteItem('/api/admin/projects', proj.id, proj.title)}
                          className="p-1.5 text-[#A5A5A5] hover:text-red-400 rounded hover:bg-[#161818]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: RESEARCH MANAGEMENT MODULE ================= */}
          {activeTab === 'research' && (
            <div className="space-y-6">
              {/* Sub-Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252828] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setResearchSubTab('overview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                      researchSubTab === 'overview'
                        ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.25)]'
                        : 'bg-[#111313] border border-[#2B2E2E] text-[#A5A5A5] hover:text-white hover:border-[#D7FF00]/40'
                    }`}
                  >
                    <Layers size={13} />
                    <span>Research Overview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResearchSubTab('research')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                      researchSubTab === 'research'
                        ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.25)]'
                        : 'bg-[#111313] border border-[#2B2E2E] text-[#A5A5A5] hover:text-white hover:border-[#D7FF00]/40'
                    }`}
                  >
                    <BookOpen size={13} />
                    <span>Manage Research ({research.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResearchSubTab('scholar')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                      researchSubTab === 'scholar'
                        ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.25)]'
                        : 'bg-[#111313] border border-[#2B2E2E] text-[#A5A5A5] hover:text-white hover:border-[#D7FF00]/40'
                    }`}
                  >
                    <GraduationCap size={13} />
                    <span>Google Scholar Settings</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {researchSubTab === 'research' && (
                    <button
                      type="button"
                      onClick={() => {
                        setModalType('research');
                        setEditingItem({
                          _isNew: true,
                          domain: 'Cybersecurity',
                          status: 'Ongoing',
                          date: '2024 — Present',
                          affiliation: 'Islamic University',
                          featured: true,
                          order_index: (research.length || 0) + 1,
                        });
                        setModalOpen(true);
                      }}
                      className="px-3 py-1 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} />
                      <span>Add Research</span>
                    </button>
                  )}
                </div>
              </div>

              {/* ================= SUBTAB 1: RESEARCH OVERVIEW ================= */}
              {researchSubTab === 'overview' && (
                <div className="space-y-6">
                  {/* Dynamic 3 Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#111313] border border-[#252828] rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-mono text-[#777] uppercase block">Total Research</span>
                        <span className="text-2xl font-mono font-extrabold text-white mt-1 block">
                          {String(research.length).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#0C0D0D] border border-[#282B2C] flex items-center justify-center text-[#D7FF00]">
                        <Layers size={18} />
                      </div>
                    </div>

                    <div className="bg-[#111313] border border-[#252828] rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-mono text-[#777] uppercase block">Ongoing Research</span>
                        <span className="text-2xl font-mono font-extrabold text-[#D7FF00] mt-1 block">
                          {String(research.filter((r) => r.status === 'Ongoing').length).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#0C0D0D] border border-[#282B2C] flex items-center justify-center text-[#D7FF00]">
                        <Clock size={18} />
                      </div>
                    </div>

                    <div className="bg-[#111313] border border-[#252828] rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-mono text-[#777] uppercase block">Research Areas</span>
                        <span className="text-2xl font-mono font-extrabold text-cyan-400 mt-1 block">
                          {String(new Set(research.map((r) => r.domain).filter(Boolean)).size).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#0C0D0D] border border-[#282B2C] flex items-center justify-center text-cyan-400">
                        <Sparkles size={18} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Showcase Preview */}
                  <div className="bg-[#111313] border border-[#252828] rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <BookOpen size={14} className="text-[#D7FF00]" />
                        <span>Featured Research Items (Top 2 Shown Initially on Frontend)</span>
                      </h4>
                      <span className="text-[10px] font-mono text-[#D7FF00]">
                        {research.filter((r) => r.featured).length} Featured
                      </span>
                    </div>

                    <div className="space-y-2">
                      {research.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between p-2.5 rounded bg-[#0C0D0D] border border-[#232526] text-xs font-mono"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="text-white font-bold block truncate">{r.title}</span>
                            <span className="text-[10px] text-[#777]">{r.domain} • {r.status}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedResearch(r)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer flex-shrink-0 ${
                              r.featured
                                ? 'bg-[#D7FF00] text-black font-extrabold'
                                : 'bg-[#181B1C] text-[#888] border border-[#303030]'
                            }`}
                          >
                            {r.featured ? 'FEATURED' : 'Standard'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SUBTAB 2: MANAGE RESEARCH ================= */}
              {researchSubTab === 'research' && (
                <div className="space-y-4">
                  {/* Search & Filter Bar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#111313] border border-[#252828] p-3 rounded-xl">
                    <div className="relative flex-1">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]" />
                      <input
                        type="text"
                        placeholder="Search research title, domain, keywords, or lab..."
                        value={researchSearch}
                        onChange={(e) => setResearchSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                      {['All', 'Ongoing', 'Exploring', 'Completed', 'Published'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setResearchStatusFilter(st)}
                          className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                            researchStatusFilter === st
                              ? 'bg-[#D7FF00] text-black font-bold'
                              : 'bg-[#161818] text-[#888] hover:text-white border border-[#2B2E2E]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Research Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {research
                      .filter((r) => {
                        const matchesSearch =
                          !researchSearch ||
                          r.title?.toLowerCase().includes(researchSearch.toLowerCase()) ||
                          r.domain?.toLowerCase().includes(researchSearch.toLowerCase()) ||
                          r.affiliation?.toLowerCase().includes(researchSearch.toLowerCase());
                        const matchesStatus =
                          researchStatusFilter === 'All' || r.status === researchStatusFilter;
                        return matchesSearch && matchesStatus;
                      })
                      .map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00]">
                                  {item.domain}
                                </span>
                                {item.featured && (
                                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#D7FF00] text-black font-extrabold tracking-wider">
                                    FEATURED
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-[#A5A5A5]">{item.status}</span>
                            </div>

                            <h4 className="font-bold text-white text-sm line-clamp-2 leading-snug">{item.title}</h4>
                            <p className="text-xs text-[#888] font-mono mt-1">{item.affiliation} • {item.date}</p>
                            <p className="text-xs text-[#A5A5A5] mt-2 line-clamp-3 leading-relaxed">{item.abstract}</p>

                            {/* Tags */}
                            {item.keywords && item.keywords.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-3">
                                {item.keywords.map((kw: string) => (
                                  <span
                                    key={kw}
                                    className="text-[9px] font-mono bg-[#0A0B0B] text-[#777] border border-[#222] px-1.5 py-0.5 rounded"
                                  >
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#202020] mt-4 flex items-center justify-between text-xs font-mono">
                            <div className="flex items-center gap-2 text-[10px] text-[#777]">
                              {item.pdf_url && <span className="text-emerald-400">PDF Attached</span>}
                              {item.github_url && <span className="text-cyan-400">Code Linked</span>}
                              {item.paper_url && <span className="text-[#D7FF00]">Paper URL</span>}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleFeaturedResearch(item)}
                                className="px-2 py-1 text-[10px] font-mono rounded border border-[#303030] text-[#888] hover:text-[#D7FF00] hover:border-[#D7FF00] transition-colors"
                                title="Toggle Featured status"
                              >
                                {item.featured ? 'Unfeature' : 'Feature'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setModalType('research');
                                  setEditingItem({
                                    ...item,
                                    keywords: Array.isArray(item.keywords) ? item.keywords.join(', ') : item.keywords,
                                  });
                                  setModalOpen(true);
                                }}
                                className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00]"
                                title="Edit Research"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem('/api/admin/research', item.id, item.title)}
                                className="p-1.5 text-[#A5A5A5] hover:text-red-400"
                                title="Delete Research"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* ================= SUBTAB 3: GOOGLE SCHOLAR SETTINGS ================= */}
              {researchSubTab === 'scholar' && (
                <div className="space-y-6 max-w-4xl">
                  <div className="bg-[#111313] border border-[#252828] rounded-xl p-5 sm:p-6 space-y-5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <GraduationCap size={18} className="text-[#D7FF00]" />
                        <h4 className="text-base font-bold text-white font-mono uppercase tracking-wider">
                          Google Scholar Profile Integration
                        </h4>
                      </div>
                      <p className="text-xs text-[#888] font-mono">
                        Configure the Google Scholar profile button displayed prominently on the public Research &amp; Publications header.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Enable / Disable Toggle */}
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          id="scholar-enabled"
                          checked={Boolean(researchSettings.scholarEnabled)}
                          onChange={(e) =>
                            setResearchSettings({
                              ...researchSettings,
                              scholarEnabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded bg-[#080909] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                        />
                        <label htmlFor="scholar-enabled" className="text-xs font-mono text-white cursor-pointer select-none">
                          Enable Google Scholar Profile Button on Public Portfolio
                        </label>
                      </div>

                      {/* Profile URL */}
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Google Scholar Profile URL
                        </label>
                        <input
                          type="url"
                          placeholder="https://scholar.google.com/citations?user=..."
                          value={researchSettings.scholarUrl || ''}
                          onChange={(e) =>
                            setResearchSettings({
                              ...researchSettings,
                              scholarUrl: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                        <p className="text-[10px] font-mono text-[#666] mt-1">
                          Paste your official Google Scholar profile URL. If blank, no fake profile will be linked.
                        </p>
                      </div>

                      {/* Button Text */}
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Custom Button Label
                        </label>
                        <input
                          type="text"
                          placeholder="Google Scholar Profile"
                          value={researchSettings.scholarButtonText || ''}
                          onChange={(e) =>
                            setResearchSettings({
                              ...researchSettings,
                              scholarButtonText: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      {/* Live Preview Box */}
                      <div className="p-4 rounded-lg bg-[#0A0B0B] border border-[#232526] space-y-2">
                        <span className="text-[10px] font-mono text-[#777] uppercase block tracking-wider">
                          Live Public Button Preview
                        </span>
                        <div className="flex items-center gap-3">
                          {researchSettings.scholarEnabled && researchSettings.scholarUrl ? (
                            <a
                              href={researchSettings.scholarUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111313] text-[#D7FF00] border border-[#D7FF00]/60 font-mono text-xs font-bold shadow-[0_0_15px_rgba(215,255,0,0.15)]"
                            >
                              <GraduationCap size={15} />
                              <span>{researchSettings.scholarButtonText || 'Google Scholar Profile'}</span>
                              <ArrowUpRight size={13} />
                            </a>
                          ) : (
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#111313] border border-[#262828] text-[#777] font-mono text-xs">
                              <GraduationCap size={14} />
                              <span>{researchSettings.scholarButtonText || 'Google Scholar Profile'} (Inactive)</span>
                            </div>
                          )}

                          {researchSettings.scholarUrl && (
                            <a
                              href={researchSettings.scholarUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1"
                            >
                              <span>Test Link in New Tab</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          disabled={savingSettings}
                          onClick={handleSaveResearchSettings}
                          className="px-5 py-2 bg-[#D7FF00] hover:bg-[#cbf500] text-black font-extrabold text-xs font-mono rounded flex items-center gap-1.5 cursor-pointer shadow-md"
                        >
                          <Save size={14} />
                          <span>{savingSettings ? 'Saving...' : 'Save Scholar Settings'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: EDUCATION ================= */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-white text-sm">{edu.degree}</h4>
                      <div className="text-xs text-[#D7FF00] font-mono mt-0.5">{edu.institution}</div>
                      <div className="text-[11px] text-[#A5A5A5] font-mono mt-1">
                        {edu.duration} &bull; {edu.cgpa}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setModalType('education');
                          setEditingItem(edu);
                          setModalOpen(true);
                        }}
                        className="p-2 text-[#A5A5A5] hover:text-[#D7FF00]"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem('/api/admin/education', edu.id, edu.degree)}
                        className="p-2 text-[#A5A5A5] hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: CERTIFICATIONS ================= */}
          {activeTab === 'certifications' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00] font-bold">
                            {cert.category}
                          </span>
                          {cert.featured && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#D7FF00] text-black font-extrabold tracking-wider">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-[#777777]">{cert.issue_date}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3 my-2">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#0C0D0D] border border-[#262A2B] p-1 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {cert.org_logo ? (
                              <img src={cert.org_logo} alt={cert.organization} className="w-full h-full object-contain" />
                            ) : (
                              <Award size={18} className="text-[#D7FF00]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-white text-sm line-clamp-1">{cert.name}</h4>
                            <p className="text-xs text-[#A5A5A5] mt-0.5">{cert.organization}</p>
                            {cert.credential_id && (
                              <p className="text-[10px] font-mono text-[#777] mt-0.5">ID: {cert.credential_id}</p>
                            )}
                          </div>
                        </div>

                        {cert.image_url && (
                          <div className="w-16 h-12 rounded border border-[#262A2B] overflow-hidden flex-shrink-0 bg-[#0C0D0D]">
                            <img src={cert.image_url} alt="Certificate preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-[#888] line-clamp-2 mt-1">{cert.description}</p>
                    </div>

                    <div className="pt-3 border-t border-[#202020] mt-3 flex items-center justify-between">
                      <div>
                        {cert.image_url ? (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Certificate Attached
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-[#666]">No Certificate Image</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setModalType('certification');
                            setEditingItem(cert);
                            setModalOpen(true);
                          }}
                          className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00]"
                          title="Edit Certification"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteItem('/api/admin/certifications', cert.id, cert.name)}
                          className="p-1.5 text-[#A5A5A5] hover:text-red-400"
                          title="Delete Certification"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: SKILLS & TECH STACK ================= */}
          {activeTab === 'skills' && (
            <div className="space-y-6">

              {/* Sub-tab Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#252828]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setSkillsSubTab('domains')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      skillsSubTab === 'domains'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#252828] hover:text-white'
                    }`}
                  >
                    <ShieldCheck size={14} />
                    <span>Skill Domains ({skills.length})</span>
                  </button>

                  <button
                    onClick={() => setSkillsSubTab('matrix')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      skillsSubTab === 'matrix'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#252828] hover:text-white'
                    }`}
                  >
                    <Layers size={14} />
                    <span>Skill Matrix Profiles ({skillMatrixProfiles.length})</span>
                  </button>

                  <button
                    onClick={() => setSkillsSubTab('tech')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      skillsSubTab === 'tech'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#252828] hover:text-white'
                    }`}
                  >
                    <Cpu size={14} />
                    <span>Tech Stack ({techStack.length})</span>
                  </button>

                  <button
                    onClick={() => setSkillsSubTab('exploring')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      skillsSubTab === 'exploring'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#252828] hover:text-white'
                    }`}
                  >
                    <Sparkles size={14} />
                    <span>Currently Exploring ({currentlyExploring.length})</span>
                  </button>

                  <button
                    onClick={() => setSkillsSubTab('settings')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      skillsSubTab === 'settings'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#252828] hover:text-white'
                    }`}
                  >
                    <SlidersHorizontal size={14} />
                    <span>Section Settings</span>
                  </button>
                </div>

                {/* Sub-tab Action Buttons */}
                <div>
                  {skillsSubTab === 'domains' && (
                    <button
                      onClick={() => {
                        setModalType('skill');
                        setEditingItem({
                          _isNew: true,
                          name: '',
                          description: '',
                          proficiency: 85,
                          icon: 'shield',
                          skills_list: [],
                          order_index: skills.length,
                        });
                        setModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D7FF00] text-black font-mono text-xs font-bold hover:shadow-[0_0_12px_rgba(215,255,0,0.4)] transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Add Domain</span>
                    </button>
                  )}

                  {skillsSubTab === 'matrix' && (
                    <button
                      onClick={() => {
                        setModalType('matrix-profile');
                        setEditingItem({
                          _isNew: true,
                          name: '',
                          role_title: '',
                          description: '',
                          metrics: [
                            { label: 'Network Security', value: 85 },
                            { label: 'Web App Security', value: 85 },
                            { label: 'Vulnerability Assessment', value: 80 },
                            { label: 'Security Tools', value: 90 },
                            { label: 'Scripting & Dev', value: 85 },
                            { label: 'Incident Response', value: 75 },
                          ],
                          order_index: skillMatrixProfiles.length,
                        });
                        setModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D7FF00] text-black font-mono text-xs font-bold hover:shadow-[0_0_12px_rgba(215,255,0,0.4)] transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Add Profile</span>
                    </button>
                  )}

                  {skillsSubTab === 'tech' && (
                    <button
                      onClick={() => {
                        setModalType('tech-item');
                        setEditingItem({
                          _isNew: true,
                          name: '',
                          tag: 'Core Tool',
                          color: '#D7FF00',
                          order_index: techStack.length,
                        });
                        setModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D7FF00] text-black font-mono text-xs font-bold hover:shadow-[0_0_12px_rgba(215,255,0,0.4)] transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Add Technology</span>
                    </button>
                  )}
                </div>
              </div>

              {/* SUBTAB 1: SKILL DOMAINS */}
              {skillsSubTab === 'domains' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skills.map((cat) => (
                      <div
                        key={cat.id}
                        className="bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 rounded-xl p-4 flex flex-col justify-between transition-all group"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181A1A] border border-[#2E3131] text-[#D7FF00] uppercase font-bold">
                                  {cat.icon || 'shield'}
                                </span>
                                <h4 className="text-sm font-bold text-white group-hover:text-[#D7FF00] transition-colors">
                                  {cat.name}
                                </h4>
                              </div>
                              <p className="text-xs text-[#8F9499] mt-1 line-clamp-1">{cat.description}</p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setModalType('skill');
                                  setEditingItem(cat);
                                  setModalOpen(true);
                                }}
                                className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] transition-colors"
                                title="Edit Domain"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteItem('/api/admin/skills', cat.id, cat.name)}
                                className="p-1.5 text-[#A5A5A5] hover:text-red-400 transition-colors"
                                title="Delete Domain"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          {/* Proficiency Bar */}
                          <div className="my-2.5">
                            <div className="flex items-center justify-between text-xs font-mono mb-1">
                              <span className="text-[#888]">Proficiency Level</span>
                              <span className="text-[#D7FF00] font-bold">{cat.proficiency ?? 85}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-[#080909] rounded-full overflow-hidden border border-[#252828]">
                              <div
                                className="h-full bg-[#D7FF00] rounded-full"
                                style={{ width: `${cat.proficiency ?? 85}%` }}
                              />
                            </div>
                          </div>

                          {/* Skills Chips */}
                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {(cat.skills_list || cat.skills || []).map((s: string, idx: number) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono px-2 py-0.5 bg-[#080909] border border-[#252828] rounded text-[#C5C5C5]"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 2: SKILL MATRIX PROFILES */}
              {skillsSubTab === 'matrix' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skillMatrixProfiles.map((profile) => (
                      <div
                        key={profile.id}
                        className="bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 rounded-xl p-4 flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-[#D7FF00]" />
                                <h4 className="text-sm font-bold text-white font-mono">{profile.name}</h4>
                                <span className="text-[10px] font-mono text-[#888] bg-[#080909] px-2 py-0.5 rounded border border-[#252828]">
                                  {profile.role_title || profile.roleTitle}
                                </span>
                              </div>
                              <p className="text-xs text-[#8F9499] mt-1 line-clamp-1">{profile.description}</p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setModalType('matrix-profile');
                                  setEditingItem(profile);
                                  setModalOpen(true);
                                }}
                                className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00]"
                                title="Edit Profile Metrics"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteItem('/api/admin/skill-matrix', profile.id, profile.name)}
                                className="p-1.5 text-[#A5A5A5] hover:text-red-400"
                                title="Delete Profile"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          {/* 6 Metrics Progress Bars */}
                          <div className="space-y-2 mt-3 pt-3 border-t border-[#1C1F1F]">
                            {(profile.metrics || []).map((m: any, mIdx: number) => (
                              <div key={mIdx}>
                                <div className="flex items-center justify-between text-[11px] font-mono mb-0.5">
                                  <span className="text-[#A5A5A5]">{m.label}</span>
                                  <span className="text-[#D7FF00] font-bold">{m.value}%</span>
                                </div>
                                <div className="w-full h-1 bg-[#080909] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#D7FF00]"
                                    style={{ width: `${m.value}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 3: TECH STACK */}
              {skillsSubTab === 'tech' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {techStack.map((tech) => (
                      <div
                        key={tech.id}
                        className="bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 rounded-xl p-3 flex items-center justify-between transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full shrink-0"
                            style={{ backgroundColor: tech.color || '#D7FF00' }}
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">{tech.name}</h4>
                            <span className="text-[10px] font-mono text-[#888] truncate block">
                              {tech.tag || 'Tool'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => {
                              setModalType('tech-item');
                              setEditingItem(tech);
                              setModalOpen(true);
                            }}
                            className="p-1 text-[#A5A5A5] hover:text-[#D7FF00]"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteTechItem(tech.id, tech.name)}
                            className="p-1 text-[#A5A5A5] hover:text-red-400"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 4: CURRENTLY EXPLORING */}
              {skillsSubTab === 'exploring' && (
                <div className="bg-[#111313] border border-[#252828] rounded-xl p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold font-mono text-white">Active Research &amp; Exploration Topics</h3>
                    <p className="text-xs text-[#8F9499] mt-0.5">
                      Topics displayed at the bottom of the Skillset section
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newExploringItem}
                      onChange={(e) => setNewExploringItem(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddExploringItem()}
                      placeholder="e.g. LLM Jailbreak Defense Framework..."
                      className="flex-1 px-3 py-2 bg-[#080909] border border-[#252828] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                    <button
                      type="button"
                      onClick={handleAddExploringItem}
                      className="px-4 py-2 bg-[#D7FF00] text-black font-mono font-bold text-xs rounded hover:shadow-[0_0_10px_rgba(215,255,0,0.4)] transition-all cursor-pointer"
                    >
                      Add Topic
                    </button>
                  </div>

                  <div className="space-y-2 pt-2">
                    {currentlyExploring.map((topic, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-lg bg-[#080909] border border-[#252828]"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00]" />
                          <span className="text-xs font-mono text-white">{topic}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteExploringItem(idx)}
                          className="p-1 text-[#888] hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 5: SECTION SETTINGS */}
              {skillsSubTab === 'settings' && (
                <div className="bg-[#111313] border border-[#252828] rounded-xl p-5 space-y-5">
                  <div>
                    <h3 className="text-sm font-bold font-mono text-white">Skillset Section Visibility &amp; Defaults</h3>
                    <p className="text-xs text-[#8F9499] mt-0.5">
                      Enable or disable individual components on the public Skillset page
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="flex items-center gap-3 p-3 bg-[#080909] border border-[#252828] rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(skillsetSettings.matrixEnabled)}
                        onChange={(e) => setSkillsetSettings({ ...skillsetSettings, matrixEnabled: e.target.checked })}
                        className="w-4 h-4 rounded bg-[#111313] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <div className="text-xs font-bold text-white font-mono">Skill Proficiency Matrix (Radar Chart)</div>
                        <div className="text-[11px] text-[#888]">Display interactive hexagonal radar chart and role profiles</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-[#080909] border border-[#252828] rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(skillsetSettings.domainsEnabled)}
                        onChange={(e) => setSkillsetSettings({ ...skillsetSettings, domainsEnabled: e.target.checked })}
                        className="w-4 h-4 rounded bg-[#111313] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <div className="text-xs font-bold text-white font-mono">Focused Security Domains (Right Column)</div>
                        <div className="text-[11px] text-[#888]">Display the 5 core discipline rows with proficiency indicators</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-[#080909] border border-[#252828] rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(skillsetSettings.techStackEnabled)}
                        onChange={(e) => setSkillsetSettings({ ...skillsetSettings, techStackEnabled: e.target.checked })}
                        className="w-4 h-4 rounded bg-[#111313] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <div className="text-xs font-bold text-white font-mono">Core Tech Stack (Horizontal Row)</div>
                        <div className="text-[11px] text-[#888]">Display verified engineering tooling and + More expansion</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-[#080909] border border-[#252828] rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(skillsetSettings.exploringEnabled)}
                        onChange={(e) => setSkillsetSettings({ ...skillsetSettings, exploringEnabled: e.target.checked })}
                        className="w-4 h-4 rounded bg-[#111313] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <div className="text-xs font-bold text-white font-mono">Currently Exploring Section</div>
                        <div className="text-[11px] text-[#888]">Display active R&amp;D topics at the bottom</div>
                      </div>
                    </label>
                  </div>

                  {/* Default Profile Selection */}
                  <div className="pt-2">
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Default Active Matrix Profile</label>
                    <select
                      value={skillsetSettings.defaultProfileId || 'foundational'}
                      onChange={(e) => setSkillsetSettings({ ...skillsetSettings, defaultProfileId: e.target.value })}
                      className="w-full sm:w-80 px-3 py-2 bg-[#080909] border border-[#252828] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    >
                      {skillMatrixProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role_title || p.roleTitle})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-3 border-t border-[#1F2222] flex justify-end">
                    <button
                      type="button"
                      disabled={savingSkillSettings}
                      onClick={handleSaveSkillsetSettings}
                      className="px-4 py-2 bg-[#D7FF00] text-black font-mono font-bold text-xs rounded hover:shadow-[0_0_12px_rgba(215,255,0,0.4)] transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Save size={14} />
                      <span>{savingSkillSettings ? 'Saving Settings...' : 'Save Section Settings'}</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ================= TAB: ACHIEVEMENTS ================= */}
          {activeTab === 'achievements' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#202020]">
                <div>
                  <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Trophy size={18} className="text-[#D7FF00]" />
                    <span>Competitive Achievements &amp; Awards</span>
                  </h3>
                  <p className="text-xs text-[#888888] font-mono mt-0.5">
                    Manage competitive milestones, CTF track records, rankings, and award verifications.
                  </p>
                </div>
                <div className="text-xs font-mono text-[#D7FF00] bg-[#D7FF00]/10 px-2.5 py-1 rounded border border-[#D7FF00]/30">
                  {achievements.length} Records
                </div>
              </div>

              {achievements.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[#303030] rounded-xl">
                  <Trophy size={32} className="text-[#555555] mx-auto mb-2" />
                  <p className="text-sm text-[#888888] font-mono">No competitive achievements registered yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                    >
                      <div>
                        {/* Header Badges */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D7FF00]/10 text-[#D7FF00] font-bold border border-[#D7FF00]/30">
                              {ach.badge || ach.category || 'Award'}
                            </span>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                              ach.is_visible !== 0
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-red-500/10 text-red-400 border-red-500/30'
                            }`}>
                              {ach.is_visible !== 0 ? 'Visible' : 'Hidden'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-[#777777]">
                            <span>Order #{ach.order_index ?? 0}</span>
                            <span>•</span>
                            <span>{ach.date}</span>
                          </div>
                        </div>

                        {/* Org & Title */}
                        <div className="flex items-start gap-3 mt-2">
                          {ach.org_logo ? (
                            <img
                              src={ach.org_logo}
                              alt=""
                              className="w-8 h-8 rounded bg-[#080909] border border-[#303030] object-contain p-1 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded bg-[#080909] border border-[#303030] flex items-center justify-center flex-shrink-0 text-[#D7FF00]">
                              <Trophy size={14} />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-[#D7FF00]">
                              {ach.title}
                            </h4>
                            <div className="text-xs text-[#A5A5A5] font-mono mt-0.5">{ach.organization}</div>
                          </div>
                        </div>

                        <p className="text-xs text-[#888888] mt-2.5 line-clamp-2">{ach.description}</p>

                        {/* Image / Certificate preview */}
                        {(ach.image_url || ach.certificate_url) && (
                          <div className="mt-3 pt-2 border-t border-[#202020] flex items-center gap-3 text-[11px] font-mono">
                            {ach.image_url && (
                              <span className="text-[#D7FF00] flex items-center gap-1">
                                <Eye size={11} /> Image attached
                              </span>
                            )}
                            {ach.certificate_url && (
                              <a
                                href={ach.certificate_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#A5A5A5] hover:text-white flex items-center gap-1 underline"
                              >
                                <ExternalLink size={11} /> Evidence Link
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-3 border-t border-[#202020] mt-3 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#555555] truncate max-w-[200px]">ID: {ach.id}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalType('achievement');
                              setEditingItem({
                                ...ach,
                                is_visible: ach.is_visible !== undefined ? ach.is_visible : 1,
                              });
                              setModalOpen(true);
                            }}
                            className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Edit Achievement"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('/api/admin/achievements', ach.id, ach.title)}
                            className="p-1.5 text-[#A5A5A5] hover:text-red-400 rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Delete Achievement"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: ACTIVITIES & LEADERSHIP ================= */}
          {activeTab === 'activities' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#202020]">
                <div>
                  <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Users size={18} className="text-[#D7FF00]" />
                    <span>Activities &amp; Leadership Management</span>
                  </h3>
                  <p className="text-xs text-[#888888] font-mono mt-0.5">
                    Manage extracurricular leadership, student representation, campus ambassador roles, and community mentoring.
                  </p>
                </div>
                <div className="text-xs font-mono text-[#D7FF00] bg-[#D7FF00]/10 px-2.5 py-1 rounded border border-[#D7FF00]/30">
                  {activities.length} Records
                </div>
              </div>

              {activities.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[#303030] rounded-xl">
                  <Users size={32} className="text-[#555555] mx-auto mb-2" />
                  <p className="text-sm text-[#888888] font-mono">No activities or leadership records registered yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                    >
                      <div>
                        {/* Header Badges */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D7FF00]/10 text-[#D7FF00] font-bold border border-[#D7FF00]/30">
                              {act.role || act.badge || 'Leadership'}
                            </span>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                              act.is_visible !== 0
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-red-500/10 text-red-400 border-red-500/30'
                            }`}>
                              {act.is_visible !== 0 ? 'Visible' : 'Hidden'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-[#777777]">
                            <span>Order #{act.order_index ?? 0}</span>
                            <span>•</span>
                            <span>{act.duration}</span>
                          </div>
                        </div>

                        {/* Org & Title */}
                        <div className="flex items-start gap-3 mt-2">
                          {act.org_logo ? (
                            <img
                              src={act.org_logo}
                              alt=""
                              className="w-8 h-8 rounded bg-[#080909] border border-[#303030] object-contain p-1 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded bg-[#080909] border border-[#303030] flex items-center justify-center flex-shrink-0 text-[#D7FF00]">
                              <Users size={14} />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-[#D7FF00]">
                              {act.title}
                            </h4>
                            <div className="text-xs text-[#A5A5A5] font-mono mt-0.5">{act.organization}</div>
                          </div>
                        </div>

                        <p className="text-xs text-[#888888] mt-2.5 line-clamp-2">{act.description}</p>

                        {/* Image / Website link preview */}
                        {(act.image_url || act.website_url) && (
                          <div className="mt-3 pt-2 border-t border-[#202020] flex items-center gap-3 text-[11px] font-mono">
                            {act.image_url && (
                              <span className="text-[#D7FF00] flex items-center gap-1">
                                <Eye size={11} /> Photo attached
                              </span>
                            )}
                            {act.website_url && (
                              <a
                                href={act.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#A5A5A5] hover:text-white flex items-center gap-1 underline"
                              >
                                <ExternalLink size={11} /> Org Website
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-3 border-t border-[#202020] mt-3 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#555555] truncate max-w-[200px]">ID: {act.id}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalType('activity');
                              setEditingItem({
                                ...act,
                                is_visible: act.is_visible !== undefined ? act.is_visible : 1,
                              });
                              setModalOpen(true);
                            }}
                            className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Edit Activity"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('/api/admin/activities', act.id, act.title)}
                            className="p-1.5 text-[#A5A5A5] hover:text-red-400 rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Delete Activity"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: GALLERY ================= */}
          {activeTab === 'gallery' && (
            <div className="space-y-5">
              {/* Gallery Header & Subtabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#252525]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGallerySubTab('photos');
                      setSelectedGalleryIds([]);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      gallerySubTab === 'photos'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#303030] hover:text-white'
                    }`}
                  >
                    <Camera size={13} />
                    <span>Photos ({gallery.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGallerySubTab('categories');
                      setSelectedGalleryIds([]);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      gallerySubTab === 'categories'
                        ? 'bg-[#D7FF00] text-black shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                        : 'bg-[#111313] text-[#A5A5A5] border border-[#303030] hover:text-white'
                    }`}
                  >
                    <Layers size={13} />
                    <span>Categories ({galleryCategories.length})</span>
                  </button>
                </div>

                <div className="text-xs font-mono text-[#888888]">
                  {gallerySubTab === 'photos'
                    ? `${gallery.filter((g) => g.is_published !== 0).length} Published • ${gallery.filter((g) => g.is_published === 0).length} Drafts`
                    : `${galleryCategories.length} Active Category Filters`}
                </div>
              </div>

              {/* ---------------- SUBTAB 1: PHOTOS MANAGEMENT ---------------- */}
              {gallerySubTab === 'photos' && (
                <div className="space-y-4">
                  {/* Search, Filter & Bulk Actions Bar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#111313] border border-[#303030] p-3 rounded-xl">
                    <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2.5">
                      {/* Search Bar */}
                      <div className="relative flex-1 min-w-[180px]">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />
                        <input
                          type="text"
                          value={gallerySearch}
                          onChange={(e) => setGallerySearch(e.target.value)}
                          placeholder="Search photos by title, caption, location..."
                          className="w-full pl-9 pr-3 py-1.5 bg-[#080909] border border-[#303030] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      {/* Category Filter Dropdown */}
                      <div className="flex items-center gap-1.5 text-xs font-mono text-[#A5A5A5]">
                        <Filter size={13} className="text-[#D7FF00]" />
                        <select
                          value={galleryCategoryFilter}
                          onChange={(e) => setGalleryCategoryFilter(e.target.value)}
                          className="bg-[#080909] border border-[#303030] rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00] cursor-pointer"
                        >
                          <option value="All">All Categories</option>
                          {galleryCategories.map((c) => (
                            <option key={c.id || c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Sort Selector */}
                      <select
                        value={gallerySortBy}
                        onChange={(e) => setGallerySortBy(e.target.value as any)}
                        className="bg-[#080909] border border-[#303030] rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00] cursor-pointer"
                      >
                        <option value="order">Sort: Order Index</option>
                        <option value="date_desc">Sort: Date (Newest)</option>
                        <option value="title">Sort: Title (A-Z)</option>
                      </select>
                    </div>

                    {/* Bulk Actions Button */}
                    {selectedGalleryIds.length > 0 && (
                      <div className="flex items-center gap-2 bg-[#1a1414] border border-red-900/60 px-3 py-1.5 rounded-lg flex-shrink-0 animate-fadeIn">
                        <span className="text-xs font-mono text-red-300 font-bold">
                          {selectedGalleryIds.length} Selected
                        </span>
                        <button
                          type="button"
                          onClick={handleBulkDeleteGallery}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold rounded flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 size={12} />
                          <span>Delete Selected</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedGalleryIds([])}
                          className="text-xs font-mono text-[#888888] hover:text-white px-1.5"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Photos Grid */}
                  {(() => {
                    const filtered = gallery
                      .filter((g) => {
                        const matchesCategory =
                          galleryCategoryFilter === 'All' || g.category === galleryCategoryFilter;
                        const query = gallerySearch.toLowerCase();
                        const matchesQuery =
                          !query ||
                          (g.title || '').toLowerCase().includes(query) ||
                          (g.caption || '').toLowerCase().includes(query) ||
                          (g.location || '').toLowerCase().includes(query);
                        return matchesCategory && matchesQuery;
                      })
                      .sort((a, b) => {
                        if (gallerySortBy === 'date_desc') {
                          return (b.date || '').localeCompare(a.date || '');
                        }
                        if (gallerySortBy === 'title') {
                          return (a.title || '').localeCompare(b.title || '');
                        }
                        return (a.order_index ?? 0) - (b.order_index ?? 0);
                      });

                    if (filtered.length === 0) {
                      return (
                        <div className="text-center py-12 border border-dashed border-[#303030] rounded-xl bg-[#0c0d0d]">
                          <Camera size={32} className="text-[#555555] mx-auto mb-2" />
                          <p className="text-xs font-mono text-[#888888]">No photos matching your criteria.</p>
                        </div>
                      );
                    }

                    const allSelected =
                      filtered.length > 0 && filtered.every((g) => selectedGalleryIds.includes(g.id));

                    return (
                      <div className="space-y-3">
                        {/* Select All Checkbox */}
                        <div className="flex items-center justify-between text-xs font-mono text-[#888888] px-1">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedGalleryIds(filtered.map((g) => g.id));
                                } else {
                                  setSelectedGalleryIds([]);
                                }
                              }}
                              className="w-3.5 h-3.5 accent-[#D7FF00] rounded"
                            />
                            <span>Select all ({filtered.length} photos)</span>
                          </label>
                          <span>Showing {filtered.length} photos</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {filtered.map((gal) => {
                            const isSelected = selectedGalleryIds.includes(gal.id);
                            return (
                              <div
                                key={gal.id}
                                className={`bg-[#111313] border rounded-xl overflow-hidden flex flex-col justify-between group transition-all duration-200 ${
                                  isSelected
                                    ? 'border-[#D7FF00] shadow-[0_0_18px_rgba(215,255,0,0.15)]'
                                    : 'border-[#303030] hover:border-[#D7FF00]/50'
                                }`}
                              >
                                {/* 16:9 Landscape Thumbnail Container */}
                                <div className="aspect-video bg-[#080909] overflow-hidden relative">
                                  <img
                                    src={gal.src}
                                    alt={gal.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />

                                  {/* Selection Checkbox on Thumbnail */}
                                  <div className="absolute top-2.5 left-2.5 z-10">
                                    <label
                                      className="cursor-pointer bg-black/80 backdrop-blur-sm p-1 rounded border border-[#303030] flex items-center justify-center hover:border-[#D7FF00]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setSelectedGalleryIds((prev) => [...prev, gal.id]);
                                          } else {
                                            setSelectedGalleryIds((prev) => prev.filter((id) => id !== gal.id));
                                          }
                                        }}
                                        className="w-3.5 h-3.5 accent-[#D7FF00] rounded"
                                      />
                                    </label>
                                  </div>

                                  {/* Badges on Thumbnail */}
                                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                                    {gal.featured ? (
                                      <span className="text-[9px] font-mono bg-[#D7FF00]/20 text-[#D7FF00] border border-[#D7FF00]/40 px-2 py-0.5 rounded flex items-center gap-1">
                                        <Star size={10} fill="#D7FF00" />
                                        <span>Featured</span>
                                      </span>
                                    ) : null}
                                    <span
                                      className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                                        gal.is_published !== 0
                                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                          : 'bg-red-500/10 text-red-400 border-red-500/30'
                                      }`}
                                    >
                                      {gal.is_published !== 0 ? 'Published' : 'Draft'}
                                    </span>
                                  </div>

                                  {/* Category Tag at Bottom of Thumbnail */}
                                  <div className="absolute bottom-2 left-2.5 z-10">
                                    <span className="text-[10px] font-mono bg-black/80 text-[#D7FF00] px-2 py-0.5 rounded border border-[#303030]">
                                      {gal.category}
                                    </span>
                                  </div>
                                </div>

                                {/* Content & Actions */}
                                <div className="p-3.5 flex-1 flex flex-col justify-between">
                                  <div>
                                    <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-[#D7FF00] transition-colors">
                                      {gal.title}
                                    </h4>
                                    <p className="text-xs text-[#A5A5A5] mt-1 line-clamp-2">
                                      {gal.caption || gal.description || 'No caption provided.'}
                                    </p>
                                  </div>

                                  <div className="pt-3 border-t border-[#202020] mt-3 flex items-center justify-between text-xs font-mono text-[#777777]">
                                    <div className="flex items-center gap-2">
                                      <span>#{gal.order_index ?? 0}</span>
                                      <span>•</span>
                                      <span>{gal.date}</span>
                                      {gal.location && (
                                        <>
                                          <span>•</span>
                                          <span className="truncate max-w-[100px] text-[#A5A5A5]">{gal.location}</span>
                                        </>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setModalType('gallery');
                                          setEditingItem({
                                            ...gal,
                                            featured: Boolean(gal.featured),
                                            is_published: gal.is_published !== undefined ? gal.is_published : 1,
                                          });
                                          setModalOpen(true);
                                        }}
                                        className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] rounded hover:bg-[#1a1c1c] transition-colors"
                                        title="Edit Photo"
                                      >
                                        <Edit2 size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteItem('/api/admin/gallery', gal.id, gal.title)}
                                        className="p-1.5 text-[#A5A5A5] hover:text-red-400 rounded hover:bg-[#1a1c1c] transition-colors"
                                        title="Delete Photo"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* ---------------- SUBTAB 2: CATEGORY MANAGEMENT ---------------- */}
              {gallerySubTab === 'categories' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-[#202020]">
                    <div>
                      <h4 className="text-sm font-mono font-bold text-white flex items-center gap-2">
                        <Layers size={15} className="text-[#D7FF00]" />
                        <span>Gallery Categories</span>
                      </h4>
                      <p className="text-xs text-[#888888] font-mono mt-0.5">
                        Manage category filter tags. Deleting a category safely reassigns associated photos to &ldquo;Personal&rdquo;.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setModalType('gallery-category');
                        setEditingItem({
                          _isNew: true,
                          name: '',
                          slug: '',
                          icon: 'ImageIcon',
                          order_index: galleryCategories.length,
                        });
                        setModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded flex items-center gap-1.5 hover:bg-[#cbf500] cursor-pointer"
                    >
                      <Plus size={14} strokeWidth={3} />
                      <span>Add Category</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {galleryCategories.map((cat) => (
                      <div
                        key={cat.id || cat.name}
                        className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-[#D7FF00]" />
                              <h5 className="font-bold text-white text-sm font-mono">{cat.name}</h5>
                            </div>
                            <div className="text-[11px] font-mono text-[#777777] mt-1">Slug: {cat.slug}</div>
                            <div className="text-[11px] font-mono text-[#A5A5A5] mt-1">
                              Display Order: #{cat.order_index ?? 0}
                            </div>
                          </div>

                          <span className="px-2 py-0.5 rounded bg-[#D7FF00]/10 text-[#D7FF00] text-xs font-mono font-bold border border-[#D7FF00]/30">
                            {cat.photo_count ?? 0} Photos
                          </span>
                        </div>

                        <div className="pt-3 border-t border-[#202020] mt-3 flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalType('gallery-category');
                              setEditingItem({ ...cat });
                              setModalOpen(true);
                            }}
                            className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Edit Category"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 text-[#A5A5A5] hover:text-red-400 rounded hover:bg-[#1a1c1c] transition-colors"
                            title="Delete Category"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: BLOG ================= */}
          {activeTab === 'blog' && (
            <div className="space-y-4">
              {/* Blog Toolbar: Search, Category Filter, Quick Stats */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
                  {/* Search */}
                  <div className="relative flex-1 max-w-md">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />
                    <input
                      type="text"
                      value={blogSearch}
                      onChange={(e) => setBlogSearch(e.target.value)}
                      placeholder="Search articles by title, tags, or topic..."
                      className="w-full pl-9 pr-3 py-1.5 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white placeholder-[#666666] focus:border-[#D7FF00] focus:outline-none"
                    />
                  </div>

                  {/* Category Filter */}
                  <div className="flex items-center gap-2">
                    <Filter size={14} className="text-[#777777] hidden sm:block" />
                    <select
                      value={blogCategoryFilter}
                      onChange={(e) => setBlogCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                    >
                      {['All', 'Web Security', 'Bug Bounty', 'CTF Writeups', 'AI Security', 'Research Notes', 'Tutorials', 'Security Automation'].map((c) => (
                        <option key={c} value={c} className="bg-[#111313] text-white">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-[#777777]">
                  <span>
                    Total: <strong className="text-white">{blogPosts.length}</strong>
                  </span>
                  <span>&bull;</span>
                  <span>
                    Featured:{' '}
                    <strong className="text-[#D7FF00]">
                      {blogPosts.filter((b) => b.featured).length}
                    </strong>
                  </span>
                  <span>&bull;</span>
                  <span>
                    Published:{' '}
                    <strong className="text-emerald-400">
                      {blogPosts.filter((b) => b.status === 'published').length}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Blog Posts List */}
              {(() => {
                const filtered = blogPosts.filter((p) => {
                  const matchCat = blogCategoryFilter === 'All' || p.category === blogCategoryFilter;
                  if (!matchCat) return false;
                  if (!blogSearch.trim()) return true;
                  const q = blogSearch.toLowerCase();
                  return (
                    (p.title || '').toLowerCase().includes(q) ||
                    (p.summary || '').toLowerCase().includes(q) ||
                    (p.tags && Array.isArray(p.tags) && p.tags.some((t: string) => t.toLowerCase().includes(q)))
                  );
                });

                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-12 bg-[#111313] border border-dashed border-[#303030] rounded-xl">
                      <BookOpen size={32} className="text-[#555555] mx-auto mb-2" />
                      <p className="text-xs font-mono text-[#888888]">No blog articles found matching current filters.</p>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 gap-3">
                    {filtered.map((post) => (
                      <div
                        key={post.id}
                        className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                      >
                        <div className="flex items-start gap-3.5 flex-1 min-w-0">
                          {/* Thumbnail / Cover Preview */}
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#080909] border border-[#252525] flex-shrink-0 overflow-hidden flex items-center justify-center text-[#777777]">
                            {post.featured_image ? (
                              <img
                                src={post.featured_image}
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <BookOpen size={20} className="text-[#444444]" />
                            )}
                          </div>

                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                                  post.status === 'published'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                                }`}
                              >
                                {post.status?.toUpperCase() || 'PUBLISHED'}
                              </span>

                              {post.featured ? (
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#D7FF00]/15 text-[#D7FF00] border border-[#D7FF00]/40 flex items-center gap-1">
                                  <Sparkles size={10} />
                                  <span>FEATURED</span>
                                </span>
                              ) : null}

                              <span className="text-[10px] font-mono text-[#D7FF00] bg-[#080909] border border-[#252525] px-2 py-0.5 rounded">
                                {post.category}
                              </span>

                              <span className="text-[10px] font-mono text-[#777777]">
                                &bull; {post.date}
                              </span>

                              <span className="text-[10px] font-mono text-[#777777]">
                                &bull; {post.read_time || '5 min read'}
                              </span>

                              <span className="text-[10px] font-mono text-[#555555]">
                                Order: #{post.order_index ?? 0}
                              </span>
                            </div>

                            <h4 className="font-bold text-white text-sm truncate">{post.title}</h4>
                            <p className="text-xs text-[#A5A5A5] line-clamp-1">{post.summary}</p>

                            {post.external_url && (
                              <div className="flex items-center gap-1 text-[11px] font-mono text-[#D7FF00] pt-0.5">
                                <ExternalLink size={11} />
                                <span className="truncate max-w-[320px]">{post.external_url}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                          <button
                            type="button"
                            onClick={() => {
                              setModalType('blog');
                              setEditingItem({
                                ...post,
                                featured: Boolean(post.featured),
                                tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags || '',
                              });
                              setModalOpen(true);
                            }}
                            className="px-3 py-1.5 bg-[#161818] border border-[#303030] hover:border-[#D7FF00] text-xs font-mono text-white rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('/api/admin/blog', post.id, post.title)}
                            className="p-1.5 text-[#777777] hover:text-red-400 rounded hover:bg-[#161818] transition-colors cursor-pointer"
                            title="Delete Article"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ================= TAB: STATISTICS ================= */}
          {activeTab === 'stats' && (
            <div className="max-w-2xl space-y-4">
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
                  Hero Statistics Cards
                </h3>
                {stats.map((st, i) => (
                  <div key={i} className="p-3 bg-[#080909] border border-[#303030] rounded-lg grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-mono text-[#777777]">Icon</label>
                      <input
                        type="text"
                        value={st.icon || ''}
                        onChange={(e) => {
                          const updated = [...stats];
                          updated[i].icon = e.target.value;
                          setStats(updated);
                        }}
                        className="w-full px-2 py-1 bg-[#111313] border border-[#303030] rounded text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-[#777777]">Value</label>
                      <input
                        type="text"
                        value={st.value || ''}
                        onChange={(e) => {
                          const updated = [...stats];
                          updated[i].value = e.target.value;
                          setStats(updated);
                        }}
                        className="w-full px-2 py-1 bg-[#111313] border border-[#303030] rounded text-xs font-mono text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-[#777777]">Label</label>
                      <input
                        type="text"
                        value={st.label || ''}
                        onChange={(e) => {
                          const updated = [...stats];
                          updated[i].label = e.target.value;
                          setStats(updated);
                        }}
                        className="w-full px-2 py-1 bg-[#111313] border border-[#303030] rounded text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-[#777777]">Sublabel</label>
                      <input
                        type="text"
                        value={st.sublabel || ''}
                        onChange={(e) => {
                          const updated = [...stats];
                          updated[i].sublabel = e.target.value;
                          setStats(updated);
                        }}
                        className="w-full px-2 py-1 bg-[#111313] border border-[#303030] rounded text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                ))}

                <button
                  disabled={savingStats}
                  onClick={async () => {
                    setSavingStats(true);
                    try {
                      const res = await fetch('/api/admin/stats', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ stats }),
                      });
                      if (res.ok) showToast('success', 'Statistics saved and published!');
                      else showToast('error', 'Failed to save statistics');
                    } catch {
                      showToast('error', 'Error saving statistics');
                    } finally {
                      setSavingStats(false);
                    }
                  }}
                  className="px-4 py-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {savingStats ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  <span>{savingStats ? 'Saving...' : 'Update Statistics'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: MESSAGES ================= */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="divide-y divide-[#303030] bg-[#111313] border border-[#303030] rounded-xl overflow-hidden">
                {messages.length === 0 ? (
                  <div className="p-8 text-center text-xs font-mono text-[#777777]">
                    No messages received yet.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="p-4 hover:bg-[#141616] transition-colors">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{msg.name}</span>
                          <span className="text-xs font-mono text-[#D7FF00]">&lt;{msg.email}&gt;</span>
                        </div>
                        <span className="text-[10px] font-mono text-[#777777]">
                          {new Date(msg.created_at).toLocaleString()}
                        </span>
                      </div>
                      <div className="font-semibold text-xs text-white mb-1">{msg.subject}</div>
                      <p className="text-xs text-[#A5A5A5] whitespace-pre-wrap font-sans leading-relaxed">
                        {msg.message}
                      </p>
                      <div className="pt-2 mt-2 border-t border-[#202020] flex items-center justify-between">
                        <a
                          href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                          className="text-[11px] font-mono text-[#D7FF00] hover:underline"
                        >
                          Reply via Email &rarr;
                        </a>
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1 text-[#777777] hover:text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ================= TAB: SECURITY & SETTINGS ================= */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              {/* Password Change Box */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider flex items-center gap-2">
                  <KeyRound size={16} />
                  <span>Update Master Passphrase</span>
                </h3>
                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">New Password (Min 10 characters)</label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded cursor-pointer hover:bg-[#cbf500]"
                  >
                    Update Password
                  </button>
                </form>
              </div>

              {/* MFA / 2FA Management */}
              <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert size={16} />
                  <span>Two-Factor Authentication (TOTP)</span>
                </h3>
                <p className="text-xs font-mono text-[#A5A5A5]">
                  Standard RFC 6238 TOTP algorithm compatible with Google Authenticator, 1Password, or Authy.
                </p>

                {mfaData ? (
                  <div className="p-4 bg-[#080909] border border-[#D7FF00]/40 rounded-lg space-y-3">
                    <div className="text-xs font-mono text-[#E0E0E0]">
                      Scan this QR code with your authenticator application:
                    </div>
                    <div className="w-48 h-48 bg-white p-2 rounded mx-auto flex items-center justify-center">
                      <img src={mfaData.qrCodeUrl} alt="TOTP QR Code" className="w-full h-full" />
                    </div>
                    <div className="text-center font-mono text-[11px] text-[#A5A5A5]">
                      Secret Key: <span className="text-[#D7FF00] select-all font-bold">{mfaData.secret}</span>
                    </div>

                    <div className="space-y-2 pt-2">
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="Enter 6-digit code to confirm"
                        value={mfaToken}
                        onChange={(e) => setMfaToken(e.target.value)}
                        className="w-full px-3 py-2 bg-[#111313] border border-[#303030] rounded text-xs font-mono text-center text-white"
                      />
                      <button
                        onClick={() => handleVerifyMfa('enable')}
                        className="w-full py-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded"
                      >
                        Confirm &amp; Enable 2FA
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono text-white">
                      Status: {user.mfa_enabled ? '✅ Active' : '❌ Disabled'}
                    </span>
                    {user.mfa_enabled ? (
                      <button
                        onClick={() => handleVerifyMfa('disable')}
                        className="px-3 py-1.5 bg-red-950 border border-red-500/50 text-red-300 text-xs font-mono rounded hover:bg-red-900"
                      >
                        Disable 2FA
                      </button>
                    ) : (
                      <button
                        onClick={handleSetupMfa}
                        className="px-4 py-1.5 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded hover:bg-[#cbf500]"
                      >
                        Setup 2FA
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB: AUDIT LOGS ================= */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <div className="bg-[#111313] border border-[#303030] rounded-xl overflow-hidden divide-y divide-[#202020]">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3.5 flex items-center justify-between text-xs font-mono hover:bg-[#141616]">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-[#080909] border border-[#303030] text-[#D7FF00] font-bold">
                        {log.action}
                      </span>
                      <span className="text-white font-medium">{log.details}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-[#777777] flex-shrink-0">
                      <span>Actor: {log.actor}</span>
                      <span>IP: {log.ip_address}</span>
                      <span>{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= MODAL: ADD / EDIT ================= */}
          {modalOpen && editingItem && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-[#111313] border border-[#303030] rounded-xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
                  <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                    {editingItem._isNew ? `Add New ${modalType}` : `Edit ${modalType}`}
                  </h3>
                  <button
                    onClick={() => {
                      setModalOpen(false);
                      setEditingItem(null);
                    }}
                    className="p-1 text-[#777777] hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSaveModal} className="space-y-4">
                  {/* PROJECT FIELDS */}
                  {modalType === 'project' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Project Title</label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Category</label>
                          <input
                            type="text"
                            value={editingItem.category || 'Web Security'}
                            onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                          />
                        </div>
                        <div className="flex items-center pt-5">
                          <label className="flex items-center gap-2 text-xs font-mono text-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingItem.featured)}
                              onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                              className="accent-[#D7FF00] w-4 h-4"
                            />
                            <span>Featured on Portfolio</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Short Description</label>
                        <textarea
                          rows={2}
                          required
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Tech Stack (Comma-separated)</label>
                        <input
                          type="text"
                          value={Array.isArray(editingItem.tech_stack) ? editingItem.tech_stack.join(', ') : editingItem.tech_stack || ''}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              tech_stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">GitHub Repo</label>
                          <input
                            type="text"
                            value={editingItem.github || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, github: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Live Demo</label>
                          <input
                            type="text"
                            value={editingItem.live_demo || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, live_demo: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white"
                          />
                        </div>
                      </div>
                      <FileUpload
                        label="Project Thumbnail Image"
                        currentValue={editingItem.image_url}
                        onUploaded={(url) => setEditingItem({ ...editingItem, image_url: url })}
                      />
                    </>
                  )}

                  {/* EDUCATION FIELDS */}
                  {modalType === 'education' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Degree / Program Title <span className="text-[#D7FF00]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.degree || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                          placeholder="e.g. B.Sc. in Computer Science & Engineering"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Institution Name <span className="text-[#D7FF00]">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.institution || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
                            placeholder="e.g. Islamic University, Bangladesh"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Department / Field of Study
                          </label>
                          <input
                            type="text"
                            value={editingItem.department || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, department: e.target.value })}
                            placeholder="e.g. Department of Computer Science & Engineering"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Duration / Timeline <span className="text-[#D7FF00]">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.duration || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, duration: e.target.value })}
                            placeholder="e.g. 2022 — Present"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">CGPA / Result</label>
                          <input
                            type="text"
                            value={editingItem.cgpa || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, cgpa: e.target.value })}
                            placeholder="e.g. 3.75 / 4.00"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Status</label>
                          <select
                            value={editingItem.status || 'Completed'}
                            onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          >
                            <option value="Ongoing">Ongoing</option>
                            <option value="Completed">Completed</option>
                            <option value="In Progress">In Progress</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) =>
                              setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })
                            }
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Description / Academic Highlights
                        </label>
                        <textarea
                          rows={3}
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          placeholder="Key coursework, research focus, or academic achievements..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Relevant Coursework / Tags (Comma-separated)
                        </label>
                        <input
                          type="text"
                          value={
                            Array.isArray(editingItem.coursework)
                              ? editingItem.coursework.join(', ')
                              : editingItem.coursework || ''
                          }
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              coursework: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="e.g. Network Security, Operating Systems, Cryptography, DBMS"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Official Website URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={editingItem.website || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, website: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      <FileUpload
                        label="Institution Logo"
                        currentValue={editingItem.logo}
                        onUploaded={(url) => setEditingItem({ ...editingItem, logo: url })}
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        hint="PNG, JPG, WEBP or SVG (Max 5MB)"
                      />
                    </>
                  )}

                  {/* RESEARCH FIELDS */}
                  {modalType === 'research' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Research Project Title</label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Threat Modeling and Defensive Frameworks for Autonomous AI Agents"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Domain / Category</label>
                          <input
                            type="text"
                            required
                            value={editingItem.domain || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, domain: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="AI Security, Protocol Security..."
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Status</label>
                          <select
                            value={editingItem.status || 'Ongoing'}
                            onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          >
                            <option value="Ongoing">Ongoing</option>
                            <option value="Exploring">Exploring</option>
                            <option value="Completed">Completed</option>
                            <option value="Published">Published</option>
                            <option value="Submitted">Submitted</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Affiliation / Lab</label>
                          <input
                            type="text"
                            value={editingItem.affiliation || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, affiliation: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Security and Privacy Lab, Islamic University"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Duration / Timeline</label>
                          <input
                            type="text"
                            value={editingItem.date || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. 2024 — Present"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id="res-featured"
                            checked={Boolean(editingItem.featured)}
                            onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                            className="w-4 h-4 rounded bg-[#080909] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                          />
                          <label htmlFor="res-featured" className="text-xs font-mono text-white cursor-pointer select-none">
                            Feature in Showcase
                          </label>
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order Index</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Abstract / Problem Formulation</label>
                        <textarea
                          rows={3}
                          required
                          value={editingItem.abstract || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, abstract: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="Comprehensive description of the research objectives and findings..."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Topic Tags / Keywords (Comma-separated)</label>
                        <input
                          type="text"
                          value={editingItem.keywords || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, keywords: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Agentic AI, Threat Modeling, Runtime Guardrails"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">GitHub Repository URL</label>
                          <input
                            type="url"
                            value={editingItem.github_url || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, github_url: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="https://github.com/..."
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Read Paper / Preprint URL</label>
                          <input
                            type="url"
                            value={editingItem.paper_url || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, paper_url: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="https://arxiv.org/... or https://..."
                          />
                        </div>
                      </div>

                      <FileUpload
                        label="Research Document / PDF"
                        currentValue={editingItem.pdf_url}
                        onUploaded={(url) => setEditingItem({ ...editingItem, pdf_url: url })}
                        accept="application/pdf"
                        hint="Upload publication PDF (Max 5MB)"
                      />

                      <FileUpload
                        label="Research Thumbnail / Illustration"
                        currentValue={editingItem.thumbnail_url}
                        onUploaded={(url) => setEditingItem({ ...editingItem, thumbnail_url: url })}
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        hint="PNG, JPG, WEBP or SVG"
                      />
                    </>
                  )}

                  {/* CERTIFICATION FIELDS */}
                  {modalType === 'certification' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Certification Name / Title</label>
                        <input
                          type="text"
                          required
                          value={editingItem.name || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Web Penetration Testing & Bug Hunting"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Category</label>
                          <input
                            type="text"
                            value={editingItem.category || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="Offensive Security, Foundations, Labs..."
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id="cert-featured"
                            checked={Boolean(editingItem.featured)}
                            onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                            className="w-4 h-4 rounded bg-[#080909] border-[#303030] text-[#D7FF00] focus:ring-0 cursor-pointer"
                          />
                          <label htmlFor="cert-featured" className="text-xs font-mono text-white cursor-pointer select-none">
                            Feature in Top 4 Showcase
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Issuing Organization</label>
                          <input
                            type="text"
                            required
                            value={editingItem.organization || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. CyberBangla, Hackviser, TryHackMe..."
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Issue Date / Year</label>
                          <input
                            type="text"
                            value={editingItem.issue_date || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, issue_date: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. 2024 or Ongoing"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Credential ID (Optional)</label>
                          <input
                            type="text"
                            value={editingItem.credential_id || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, credential_id: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. CWL-C3SA-1234"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Verification URL (Optional)</label>
                          <input
                            type="url"
                            value={editingItem.credential_url || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, credential_url: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="https://..."
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order Index</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div className="flex items-center text-[11px] font-mono text-[#777] pt-5">
                          Lower values appear first in the portfolio.
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Description</label>
                        <textarea
                          rows={2}
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>

                      {/* Organization Logo Upload */}
                      <FileUpload
                        label="Organization / Issuer Logo"
                        currentValue={editingItem.org_logo}
                        onUploaded={(url) => setEditingItem({ ...editingItem, org_logo: url })}
                        hint="PNG, SVG, WEBP or JPG (Recommended: 1:1 square icon)"
                      />

                      {/* Certificate Image Document Upload */}
                      <FileUpload
                        label="Certificate Document / Image"
                        currentValue={editingItem.image_url}
                        onUploaded={(url) => setEditingItem({ ...editingItem, image_url: url })}
                        hint="PNG, JPG, WEBP or PDF certificate file (Max 5MB)"
                      />
                    </>
                  )}

                  {/* SKILL DOMAIN FIELDS */}
                  {modalType === 'skill' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Domain Name</label>
                        <input
                          type="text"
                          required
                          value={editingItem.name || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Web Security & VAPT"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Domain Icon</label>
                          <select
                            value={editingItem.icon || 'shield'}
                            onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          >
                            <option value="shield">Shield (Web Security & VAPT)</option>
                            <option value="wrench">Wrench (Tools & Scanners)</option>
                            <option value="code">Code2 (Programming & Scripting)</option>
                            <option value="server">Server (Infrastructure & Systems)</option>
                            <option value="search">Search (Forensics & IR)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Proficiency ({editingItem.proficiency ?? 85}%)</label>
                          <input
                            type="range"
                            min="50"
                            max="100"
                            value={editingItem.proficiency ?? 85}
                            onChange={(e) => setEditingItem({ ...editingItem, proficiency: parseInt(e.target.value) || 85 })}
                            className="w-full accent-[#D7FF00] cursor-pointer mt-2"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Short Description (1 Line)</label>
                        <textarea
                          rows={2}
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="Concise summary of competencies in this domain..."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Key Competencies / Skills (Comma-separated)
                        </label>
                        <textarea
                          rows={3}
                          value={Array.isArray(editingItem.skills_list) ? editingItem.skills_list.join(', ') : (Array.isArray(editingItem.skills) ? editingItem.skills.join(', ') : editingItem.skills_list || '')}
                          onChange={(e) => {
                            const list = e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean);
                            setEditingItem({ ...editingItem, skills_list: list, skills: list });
                          }}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Web Application Security, OWASP Top 10, API Security, IDOR..."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order Index</label>
                        <input
                          type="number"
                          value={editingItem.order_index ?? 0}
                          onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                        />
                      </div>
                    </>
                  )}

                  {/* SKILL MATRIX PROFILE FIELDS */}
                  {modalType === 'matrix-profile' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Profile Tab Name</label>
                          <input
                            type="text"
                            required
                            value={editingItem.name || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Penetration Tester"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Role Title</label>
                          <input
                            type="text"
                            value={editingItem.role_title || editingItem.roleTitle || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, role_title: e.target.value, roleTitle: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Offensive Security & VAPT"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Profile Description</label>
                        <textarea
                          rows={2}
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="Description of this profile role..."
                        />
                      </div>

                      {/* 6 Radar Metrics with Sliders */}
                      <div>
                        <label className="block text-xs font-mono text-[#D7FF00] font-bold uppercase mb-2">
                          Hexagonal Radar Metrics (0 - 100%)
                        </label>
                        <div className="space-y-2.5 bg-[#080909] p-3 rounded-lg border border-[#252828]">
                          {(editingItem.metrics || [
                            { label: 'Network Security', value: 85 },
                            { label: 'Web App Security', value: 85 },
                            { label: 'Vulnerability Assessment', value: 80 },
                            { label: 'Security Tools', value: 90 },
                            { label: 'Scripting & Dev', value: 85 },
                            { label: 'Incident Response', value: 75 },
                          ]).map((m: any, mIdx: number) => (
                            <div key={mIdx} className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-mono">
                                <span className="text-white">{m.label}</span>
                                <span className="text-[#D7FF00] font-bold">{m.value}%</span>
                              </div>
                              <input
                                type="range"
                                min="30"
                                max="100"
                                value={m.value}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 0;
                                  const updatedMetrics = [...(editingItem.metrics || [])];
                                  updatedMetrics[mIdx] = { ...m, value: val };
                                  setEditingItem({ ...editingItem, metrics: updatedMetrics });
                                }}
                                className="w-full accent-[#D7FF00] cursor-pointer"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* TECH ITEM FIELDS */}
                  {modalType === 'tech-item' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Technology Name</label>
                          <input
                            type="text"
                            required
                            value={editingItem.name || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Python, Linux, Docker, Burp Suite..."
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Specialization / Tag</label>
                          <input
                            type="text"
                            value={editingItem.tag || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, tag: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Web Exploitation, Packet Analysis..."
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Brand Color (Hex)</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={editingItem.color || '#D7FF00'}
                              onChange={(e) => setEditingItem({ ...editingItem, color: e.target.value })}
                              className="w-9 h-9 rounded bg-transparent border border-[#303030] cursor-pointer"
                            />
                            <input
                              type="text"
                              value={editingItem.color || '#D7FF00'}
                              onChange={(e) => setEditingItem({ ...editingItem, color: e.target.value })}
                              className="flex-1 px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order Index</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* ACHIEVEMENT FIELDS */}
                  {modalType === 'achievement' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Achievement Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. 11th Place — Onsite CTF Competition"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Organization / Competition Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.organization || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. EWU National RoboFest 2026"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Position / Rank Badge *
                          </label>
                          <input
                            type="text"
                            value={editingItem.badge || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. 1st Place, Top 3%, Finalist"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Achievement Date / Year *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.date || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. 2026, May 2024"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Category / Track
                          </label>
                          <input
                            type="text"
                            value={editingItem.category || 'CTF Competition'}
                            onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. CTF Competition, Platform Ranking"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Role / Team Description
                        </label>
                        <input
                          type="text"
                          value={editingItem.role || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Team Competitor (IUCSC Team)"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Description *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="Short summary of the achievement, challenges solved, or recognition received..."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Certificate / Evidence URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={editingItem.certificate_url || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, certificate_url: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="https://... or /certificates/..."
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <FileUpload
                          label="Organization Logo"
                          currentValue={editingItem.org_logo || ''}
                          onUploaded={(url) => setEditingItem({ ...editingItem, org_logo: url })}
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          hint="PNG, JPG, WEBP, SVG (Max 5MB)"
                        />
                        <FileUpload
                          label="Achievement Image / Certificate Preview"
                          currentValue={editingItem.image_url || ''}
                          onUploaded={(url) => setEditingItem({ ...editingItem, image_url: url })}
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          hint="PNG, JPG, JPEG, WEBP (Max 5MB)"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Display Order Index
                          </label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div className="flex items-center pt-5">
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-mono text-white">
                            <input
                              type="checkbox"
                              checked={editingItem.is_visible !== 0}
                              onChange={(e) => setEditingItem({ ...editingItem, is_visible: e.target.checked ? 1 : 0 })}
                              className="w-4 h-4 rounded border-[#303030] bg-[#080909] accent-[#D7FF00]"
                            />
                            <span>Visible on Public Portfolio</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* ACTIVITIES & LEADERSHIP FIELDS */}
                  {modalType === 'activity' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Activity / Initiative Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="e.g. Club Media Leadership & Hands-on CTF Workshop Instruction"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Organization Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.organization || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Islamic University Cybersecurity Club (IUCSC)"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Position / Role *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.role || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Press Secretary, Campus Ambassador, Volunteer"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Duration / Date *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingItem.duration || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, duration: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. 2024 — Present, 2023 — 2024"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Badge / Secondary Tag
                          </label>
                          <input
                            type="text"
                            value={editingItem.badge || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                            placeholder="e.g. Executive Board, Core Organizer"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Description *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingItem.description || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="Describe responsibilities, community impact, mentorship activities, or events organized..."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Organization Website or Related URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={editingItem.website_url || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, website_url: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          placeholder="https://..."
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <FileUpload
                          label="Organization Logo"
                          currentValue={editingItem.org_logo || ''}
                          onUploaded={(url) => setEditingItem({ ...editingItem, org_logo: url })}
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          hint="PNG, JPG, WEBP, SVG (Max 5MB)"
                        />
                        <FileUpload
                          label="Activity / Event Photo"
                          currentValue={editingItem.image_url || ''}
                          onUploaded={(url) => setEditingItem({ ...editingItem, image_url: url })}
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          hint="PNG, JPG, JPEG, WEBP (Max 5MB)"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Display Order Index
                          </label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
                          />
                        </div>
                        <div className="flex items-center pt-5">
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-mono text-white">
                            <input
                              type="checkbox"
                              checked={editingItem.is_visible !== 0}
                              onChange={(e) => setEditingItem({ ...editingItem, is_visible: e.target.checked ? 1 : 0 })}
                              className="w-4 h-4 rounded border-[#303030] bg-[#080909] accent-[#D7FF00]"
                            />
                            <span>Visible on Public Portfolio</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* GALLERY FIELDS */}
                  {modalType === 'gallery' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Photo Title <span className="text-[#D7FF00]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          placeholder="e.g., CyberCon Keynote Presentation"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Category <span className="text-[#D7FF00]">*</span>
                          </label>
                          <select
                            value={editingItem.category || (galleryCategories[0]?.name ?? 'Personal')}
                            onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          >
                            {galleryCategories.map((c) => (
                              <option key={c.id || c.name} value={c.name} className="bg-[#111313] text-white">
                                {c.name}
                              </option>
                            ))}
                            {editingItem.category && !galleryCategories.some((c) => c.name === editingItem.category) && (
                              <option value={editingItem.category} className="bg-[#111313] text-white">
                                {editingItem.category}
                              </option>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Date / Year</label>
                          <input
                            type="text"
                            value={editingItem.date || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                            placeholder="e.g., 2025 or October 2025"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Location (Optional)</label>
                        <input
                          type="text"
                          value={editingItem.location || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                          placeholder="e.g., Dhaka, Bangladesh"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <FileUpload
                        label="Photo / Image (JPG, JPEG, PNG, WEBP)"
                        currentValue={editingItem.src}
                        onUploaded={(url) => setEditingItem({ ...editingItem, src: url })}
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        hint="High quality landscape photo (16:9 ratio recommended, Max 5MB)"
                      />

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Description / Caption (Optional)
                        </label>
                        <textarea
                          rows={3}
                          value={editingItem.caption || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, caption: e.target.value })}
                          placeholder="Brief description of this photo or memory..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) =>
                              setEditingItem({ ...editingItem, order_index: parseInt(e.target.value, 10) || 0 })
                            }
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-6 pt-5">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={Boolean(editingItem.featured)}
                              onChange={(e) =>
                                setEditingItem({ ...editingItem, featured: e.target.checked ? 1 : 0 })
                              }
                              className="w-4 h-4 rounded border-[#303030] bg-[#080909] accent-[#D7FF00]"
                            />
                            <span className="text-xs font-mono text-white">Featured Photo</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={editingItem.is_published !== 0}
                              onChange={(e) =>
                                setEditingItem({ ...editingItem, is_published: e.target.checked ? 1 : 0 })
                              }
                              className="w-4 h-4 rounded border-[#303030] bg-[#080909] accent-[#D7FF00]"
                            />
                            <span className="text-xs font-mono text-white">Published</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* GALLERY CATEGORY FIELDS */}
                  {modalType === 'gallery-category' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Category Name <span className="text-[#D7FF00]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.name || ''}
                          onChange={(e) => {
                            const name = e.target.value;
                            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                            setEditingItem({
                              ...editingItem,
                              name,
                              slug: editingItem._isNew || !editingItem.slug ? slug : editingItem.slug,
                            });
                          }}
                          placeholder="e.g., Cybersecurity Events"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">URL Slug</label>
                          <input
                            type="text"
                            value={editingItem.slug || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })}
                            placeholder="e.g., cybersecurity-events"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) =>
                              setEditingItem({ ...editingItem, order_index: parseInt(e.target.value, 10) || 0 })
                            }
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Icon Identifier</label>
                        <select
                          value={editingItem.icon || 'ImageIcon'}
                          onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value })}
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        >
                          <option value="ImageIcon">Image / Photo (Default)</option>
                          <option value="Shield">Shield / Security</option>
                          <option value="Trophy">Trophy / Award</option>
                          <option value="GraduationCap">Graduation / University</option>
                          <option value="Users">Users / Community</option>
                          <option value="Compass">Compass / Travel</option>
                          <option value="Camera">Camera</option>
                        </select>
                      </div>
                    </>
                  )}

                  {/* BLOG FIELDS */}
                  {modalType === 'blog' && (
                    <>
                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Article Title <span className="text-[#D7FF00]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.title || ''}
                          onChange={(e) => {
                            const title = e.target.value;
                            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                            setEditingItem({
                              ...editingItem,
                              title,
                              slug: editingItem._isNew || !editingItem.slug ? slug : editingItem.slug,
                            });
                          }}
                          placeholder="e.g., Deconstructing Attack Vectors in Model Context Protocol"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                            Category <span className="text-[#D7FF00]">*</span>
                          </label>
                          <select
                            value={editingItem.category || 'Web Security'}
                            onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          >
                            {[
                              'Web Security',
                              'Bug Bounty',
                              'CTF Writeups',
                              'AI Security',
                              'Research Notes',
                              'Tutorials',
                              'Security Automation',
                            ].map((c) => (
                              <option key={c} value={c} className="bg-[#111313] text-white">
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">URL Slug</label>
                          <input
                            type="text"
                            value={editingItem.slug || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })}
                            placeholder="e.g., mcp-security-threat-model"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Publication Date</label>
                          <input
                            type="text"
                            value={editingItem.date || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                            placeholder="e.g., March 2026"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Reading Time</label>
                          <input
                            type="text"
                            value={editingItem.read_time || editingItem.readTime || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, read_time: e.target.value, readTime: e.target.value })}
                            placeholder="e.g., 7 min read"
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>
                      </div>

                      <FileUpload
                        label="Cover Image / Thumbnail (JPG, JPEG, PNG, WEBP)"
                        currentValue={editingItem.featured_image || editingItem.featuredImage}
                        onUploaded={(url) => setEditingItem({ ...editingItem, featured_image: url, featuredImage: url })}
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        hint="Landscape cover image (16:9 ratio recommended, Max 5MB)"
                      />

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          External Article URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={editingItem.external_url || editingItem.externalUrl || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, external_url: e.target.value, externalUrl: e.target.value })}
                          placeholder="e.g., https://medium.com/@... or https://dev.to/..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Tags (Comma-separated)
                        </label>
                        <input
                          type="text"
                          value={Array.isArray(editingItem.tags) ? editingItem.tags.join(', ') : editingItem.tags || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, tags: e.target.value })}
                          placeholder="e.g., MCP, AI Security, Threat Modeling"
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Summary / Description <span className="text-[#D7FF00]">*</span>
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingItem.summary || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, summary: e.target.value })}
                          placeholder="Brief abstract or executive summary of the publication..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                          Article Content / Paragraphs (Double line break separated)
                        </label>
                        <textarea
                          rows={6}
                          value={Array.isArray(editingItem.content) ? editingItem.content.join('\n\n') : editingItem.content || ''}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              content: e.target.value.split('\n\n').filter(Boolean),
                            })
                          }
                          placeholder="Full article content formatted in paragraphs..."
                          className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Publication Status</label>
                          <select
                            value={editingItem.status || 'published'}
                            onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })}
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          >
                            <option value="published">Published (Public)</option>
                            <option value="draft">Draft (Private)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-[#A5A5A5] mb-1">Display Order</label>
                          <input
                            type="number"
                            value={editingItem.order_index ?? 0}
                            onChange={(e) =>
                              setEditingItem({ ...editingItem, order_index: parseInt(e.target.value, 10) || 0 })
                            }
                            className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center pt-5">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={Boolean(editingItem.featured)}
                              onChange={(e) =>
                                setEditingItem({ ...editingItem, featured: e.target.checked ? 1 : 0 })
                              }
                              className="w-4 h-4 rounded border-[#303030] bg-[#080909] accent-[#D7FF00]"
                            />
                            <span className="text-xs font-mono text-white">Mark as Featured</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="pt-3 border-t border-[#303030] flex items-center justify-end gap-3">
                    <button
                      type="button"
                      disabled={savingModal}
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 border border-[#303030] rounded text-xs font-mono text-[#A5A5A5] hover:text-white disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingModal}
                      className="px-5 py-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded cursor-pointer hover:bg-[#cbf500] disabled:opacity-60 flex items-center gap-2"
                    >
                      {savingModal && <Loader2 size={14} className="animate-spin" />}
                      <span>{savingModal ? 'Saving...' : 'Save Item'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {/* ================= MODAL: BULK UPLOAD PHOTOS ================= */}
          {bulkUploadModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-[#111313] border border-[#303030] rounded-xl max-w-lg w-full p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
                  <div className="flex items-center gap-2">
                    <UploadCloud size={18} className="text-[#D7FF00]" />
                    <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                      Bulk Upload Gallery Photos
                    </h3>
                  </div>
                  {!bulkUploading && (
                    <button
                      onClick={() => {
                        setBulkUploadModalOpen(false);
                        setBulkUploadFiles([]);
                        setBulkUploadProgress('');
                      }}
                      className="p-1 text-[#777777] hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                      Assign to Category
                    </label>
                    <select
                      value={bulkUploadCategory}
                      onChange={(e) => setBulkUploadCategory(e.target.value)}
                      disabled={bulkUploading}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:border-[#D7FF00] focus:outline-none"
                    >
                      {galleryCategories.map((c) => (
                        <option key={c.id || c.name} value={c.name} className="bg-[#111313] text-white">
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#A5A5A5] mb-1">
                      Select Photos (Multiple allowed, PNG / JPG / WEBP, Max 5MB each)
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      disabled={bulkUploading}
                      onChange={(e) => {
                        if (e.target.files) {
                          setBulkUploadFiles(Array.from(e.target.files));
                        }
                      }}
                      className="w-full px-3 py-2 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-[#A5A5A5] file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-mono file:bg-[#D7FF00] file:text-black file:font-bold hover:file:bg-[#cbf500] cursor-pointer"
                    />
                  </div>

                  {bulkUploadFiles.length > 0 && (
                    <div className="bg-[#080909] border border-[#202020] rounded-lg p-3 max-h-40 overflow-y-auto space-y-1.5">
                      <div className="text-[11px] font-mono font-bold text-[#D7FF00] mb-1 flex items-center justify-between">
                        <span>{bulkUploadFiles.length} file(s) selected:</span>
                        <span>
                          {(bulkUploadFiles.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                      {bulkUploadFiles.map((file, idx) => (
                        <div key={idx} className="text-[11px] font-mono text-[#A5A5A5] flex items-center justify-between">
                          <span className="truncate max-w-[280px]">{file.name}</span>
                          <span className="text-[#777777]">{(file.size / 1024).toFixed(0)} KB</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {bulkUploading && (
                    <div className="bg-[#151915] border border-[#D7FF00]/30 rounded-lg p-3 text-center space-y-2">
                      <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#D7FF00]">
                        <Loader2 size={16} className="animate-spin" />
                        <span>{bulkUploadProgress || 'Processing upload...'}</span>
                      </div>
                      <div className="w-full bg-[#202020] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#D7FF00] h-full animate-pulse w-full" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#303030] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={bulkUploading}
                    onClick={() => {
                      setBulkUploadModalOpen(false);
                      setBulkUploadFiles([]);
                      setBulkUploadProgress('');
                    }}
                    className="px-4 py-2 border border-[#303030] rounded text-xs font-mono text-[#A5A5A5] hover:text-white disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={bulkUploading || bulkUploadFiles.length === 0}
                    onClick={handleExecuteBulkUpload}
                    className="px-5 py-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded cursor-pointer hover:bg-[#cbf500] disabled:opacity-50 flex items-center gap-2"
                  >
                    {bulkUploading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={14} />
                        <span>Upload {bulkUploadFiles.length > 0 ? `(${bulkUploadFiles.length})` : ''}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
