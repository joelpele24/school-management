import { useEffect, useState } from 'react';
import { api } from '../api';

export function Classes() {
  const [classes, setClasses] = useState<any[]>([]);
  useEffect(() => {
    api.get('/classes').then(res => setClasses(res.data)).catch(console.error);
  }, []);
  return (
    <div className="p-6">
      <h1 className="text-2xl font-extrabold mb-4">Liste des Classes</h1>
      <div className="bg-white p-4 rounded-xl shadow">Total : {classes.length} classes</div>
    </div>
  );
}