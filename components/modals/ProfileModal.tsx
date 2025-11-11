

import React, { useState, useEffect } from 'react';
import type { UserProfile } from '../../types';
import { Modal } from './Modal';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  onSave: (profile: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, userProfile, onSave }) => {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen && userProfile) {
            setName(userProfile.name);
            setAge(userProfile.age);
            setGender(userProfile.gender);
            setPhone(userProfile.phone);
        } else if (isOpen) {
            // Reset form if no profile exists
            setName('');
            setAge('');
            setGender('Male');
            setPhone('');
        }
        setPassword('');
        setConfirmPassword('');
        setError('');
    }, [isOpen, userProfile]);

    const handleSave = () => {
        setError('');
        if (!name || !age || !phone) {
            setError('Name, age, and phone are required.');
            return;
        }
        if (isNaN(parseInt(age)) || parseInt(age) <= 0) {
            setError('Please enter a valid age.');
            return;
        }
        if (!/^\d{10}$/.test(phone.replace(/\s/g, ''))) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }
        
        // Password validation is only required if a new password is being set.
        if (password) {
            if (password !== confirmPassword) {
                setError("Passwords do not match.");
                return;
            }
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(password)) {
                setError("Password must be 8+ characters and include an uppercase letter, a lowercase letter, a number, and a symbol (@$!%*?&).");
                return;
            }
        }
        
        onSave({ name, age, gender, phone, password: password || undefined });
    };

    const renderFooter = () => (
        <div className="flex justify-end">
            <button
                onClick={handleSave}
                className="w-full md:w-auto bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 transition"
            >
                Save Details
            </button>
        </div>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="My Profile" footer={renderFooter()}>
            <div className="space-y-6">
                <p className="text-sm text-slate-500">Save your details for a faster checkout. Password is only required if you want to set or change it.</p>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                     <div>
                        <label htmlFor="profile-name" className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
                        <input id="profile-name" type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                    </div>
                     <div>
                        <label htmlFor="profile-age" className="block text-sm font-medium text-slate-600 mb-1">Age</label>
                        <input id="profile-age" type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                    </div>
                     <div>
                        <label htmlFor="profile-gender" className="block text-sm font-medium text-slate-600 mb-1">Gender</label>
                        <select id="profile-gender" value={gender} onChange={e => setGender(e.target.value as any)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900">
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                        <input id="profile-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                     <h4 className="font-bold text-slate-800 mb-2">Set/Update Password</h4>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="profile-password" className="block text-sm font-medium text-slate-600 mb-1">New Password</label>
                            <input id="profile-password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                        </div>
                         <div>
                            <label htmlFor="profile-confirm-password" className="block text-sm font-medium text-slate-600 mb-1">Confirm Password</label>
                            <input id="profile-confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                        </div>
                     </div>
                </div>

                {error && <p className='text-red-600 text-sm mt-2 text-center bg-red-100 p-2 rounded-md'>{error}</p>}
            </div>
        </Modal>
    );
};