import React, { createContext, useContext, useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, doc, setDoc, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Employee, LeaveRecord, Category, AppSettings } from '../types';

interface StoreContextType {
  employees: Employee[];
  leaveRecords: LeaveRecord[];
  departments: Category[];
  positions: Category[];
  teams: Category[];
  settings: AppSettings | null;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  loading: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [departments, setDepartments] = useState<Category[]>([]);
  const [positions, setPositions] = useState<Category[]>([]);
  const [teams, setTeams] = useState<Category[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('isAdmin') === 'true');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem('isAdmin', String(isAdmin));
  }, [isAdmin]);

  useEffect(() => {
    const unsubEmployees = onSnapshot(query(collection(db, 'employees'), orderBy('fullName')), (snapshot) => {
      setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee)));
    });

    const unsubLeaves = onSnapshot(query(collection(db, 'leaveRecords'), orderBy('date', 'desc')), (snapshot) => {
      setLeaveRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRecord)));
    });

    const unsubDepts = onSnapshot(query(collection(db, 'departments')), (snapshot) => {
      setDepartments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    });

    const unsubPositions = onSnapshot(query(collection(db, 'positions')), (snapshot) => {
      setPositions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    });

    const unsubTeams = onSnapshot(query(collection(db, 'teams')), (snapshot) => {
      setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'config'), async (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.data() as AppSettings);
      } else {
        // Initial setup
        const defaultSettings = { adminPin: '1234' };
        await setDoc(doc(db, 'settings', 'config'), defaultSettings);
        setSettings(defaultSettings);

        // Seed initial categories if empty
        const seedCategories = async () => {
          const depts = ['Curing', 'Sampling', 'Vận Chuyển'];
          const pos = ['Supervisor', 'Leader', 'Helper', 'Worker'];
          const teams = ['A', 'B', 'C'];

          for (const name of depts) await addDoc(collection(db, 'departments'), { name });
          for (const name of pos) await addDoc(collection(db, 'positions'), { name });
          for (const name of teams) await addDoc(collection(db, 'teams'), { name });
        };
        
        const deptsSnap = await getDocs(collection(db, 'departments'));
        if (deptsSnap.empty) seedCategories();
      }
      setLoading(false);
    });

    return () => {
      unsubEmployees();
      unsubLeaves();
      unsubDepts();
      unsubPositions();
      unsubTeams();
      unsubSettings();
    };
  }, []);

  return (
    <StoreContext.Provider value={{
      employees,
      leaveRecords,
      departments,
      positions,
      teams,
      settings,
      isAdmin,
      setIsAdmin,
      loading
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
