import { 
  HomeIcon, 
  UsersIcon, 
  BriefcaseIcon, 
  DocumentTextIcon,
  Cog6ToothIcon,
  CalendarIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  TruckIcon,
  HeartIcon,
  BellIcon,

  ClipboardDocumentListIcon,
  ShieldCheckIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { FaGraduationCap, FaRegCalendarAlt, FaUserCheck, FaGavel, FaChalkboardTeacher, FaFileContract, FaStar, FaPlane } from 'react-icons/fa';

export interface MenuItem {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
  children?: MenuItem[];
}

export const menuConfig: MenuItem[] = [
  {
    name: 'Tableau de bord',
    href: '/',
    icon: HomeIcon,
    roles: ['ADMIN', 'RH', 'DIRECTEUR', 'AGENT']
  },
  {
    name: 'Gestion RH',
    icon: UsersIcon,
    roles: ['ADMIN', 'RH', 'DIRECTEUR', 'AGENT'],
    children: [
      { name: 'Agents & Carrière', href: '/agents', icon: UsersIcon, roles: ['ADMIN', 'RH', 'DIRECTEUR', 'AGENT'] },
      { name: 'Grades', href: '/grades', icon: FaGraduationCap, roles: ['ADMIN', 'RH'] },
      { name: 'Fonctions', href: '/fonctions', icon: BriefcaseIcon, roles: ['ADMIN', 'RH'] },
      { name: 'Directions', href: '/directions', icon: DocumentTextIcon, roles: ['ADMIN', 'RH'] },
    ]
  },
  {
    name: 'Absences & Congés',
    icon: CalendarIcon,
    roles: ['ADMIN', 'RH', 'DIRECTEUR', 'AGENT'],
    children: [
      { name: 'Demandes de congé', href: '/conges', icon: FaRegCalendarAlt, roles: ['ADMIN', 'RH', 'DIRECTEUR', 'AGENT'] },
      { name: 'Présences', href: '/presences', icon: ClockIcon, roles: ['ADMIN', 'RH', 'DIRECTEUR'] },
      { name: 'Absences', href: '/absences', icon: ExclamationTriangleIcon, roles: ['ADMIN', 'RH', 'DIRECTEUR'] },
      { name: 'Permissions', href: '/permissions', icon: FaUserCheck, roles: ['ADMIN', 'RH', 'DIRECTEUR'] },
    ]
  },
  {
    name: 'Discipline & Sanctions',
    icon: FaGavel,
    roles: ['ADMIN', 'RH'],
    children: [
      { name: 'Sanctions', href: '/sanctions', icon: FaGavel, roles: ['ADMIN', 'RH'] },
    ]
  },
  {
    name: 'Formations',
    icon: AcademicCapIcon,
    roles: ['ADMIN', 'RH', 'AGENT'],
    children: [
      { name: 'Catalogue formations', href: '/formations', icon: FaChalkboardTeacher, roles: ['ADMIN', 'RH'] },
      { name: 'Inscriptions', href: '/inscriptions', icon: FaChalkboardTeacher, roles: ['ADMIN', 'RH'] },
      { name: 'Mes formations', href: '/mes-formations', icon: FaChalkboardTeacher, roles: ['AGENT'] },
    ]
  },
  {
    name: 'Contrats & Évaluations',
    icon: DocumentTextIcon,
    roles: ['ADMIN', 'RH'],
    children: [
      { name: 'Contrats', href: '/contrats', icon: FaFileContract, roles: ['ADMIN', 'RH'] },
      { name: 'Évaluations', href: '/evaluations', icon: FaStar, roles: ['ADMIN', 'RH', 'DIRECTEUR'] },
    ]
  },
  {
    name: 'Missions & Primes',
    icon: TruckIcon,
    roles: ['ADMIN', 'RH'],
    children: [
      { name: 'Missions', href: '/missions', icon: FaPlane, roles: ['ADMIN', 'RH'] },
      { name: 'Primes', href: '/primes', icon: CurrencyDollarIcon, roles: ['ADMIN', 'RH'] },
      { name: 'Retraites', href: '/retraites', icon: HeartIcon, roles: ['ADMIN', 'RH'] },
    ]
  },
  {
    name: 'Notifications',
    href: '/notifications',
    icon: BellIcon,
    roles: ['ADMIN', 'RH', 'AGENT']
  },

/*   {
    name: 'Statistiques',
    href: '/statistics',
    icon: ChartBarIcon,
    roles: ['ADMIN', 'RH']
  }, */
  
  {
    name: 'Paramètres',
    icon: Cog6ToothIcon,
    roles: ['ADMIN'],
    children: [
      { 
        name: 'Utilisateurs', 
        href: '/users', 
        icon: UserGroupIcon, 
        roles: ['ADMIN'] 
      },
      { 
        name: 'Rôles', 
        href: '/roles', 
        icon: ShieldCheckIcon, 
        roles: ['ADMIN'] 
      },
      { 
        name: 'Gestion des logs', 
        href: '/logs', 
        icon: ClipboardDocumentListIcon, 
        roles: ['ADMIN'] 
      },
      // Ajoutez d'autres sous-menus si nécessaire
    ]
  }
];