'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Check, UploadCloud, ChevronDown, User, MapPin, GraduationCap,
  Calendar, Book, CheckSquare, BarChart3, Clock,
  Monitor, Lock, Phone, Globe, Edit2, Bell, BookOpen,
  Sparkles, Target, ArrowRight, ArrowLeft, Languages
} from 'lucide-react';

import onboarding1 from '@/app/assets/Onboarding/onboarding1.png';
import onboarding2 from '@/app/assets/Onboarding/onboarding2.png';
import onboarding3 from '@/app/assets/Onboarding/onboarding3.png';
import onboarding4 from '@/app/assets/Onboarding/onboarding4.png';
import rankoLogo from '@/app/assets/Ranko-logo.png';

const steps = [
  { id: 1, name: 'Account Info' },
  { id: 2, name: 'Academic Profile' },
  { id: 3, name: 'Study Preferences' },
  { id: 4, name: 'Complete' },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1 State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [hasReferral, setHasReferral] = useState(false);
  const [isValidatingReferral, setIsValidatingReferral] = useState(false);
  const [referralStatus, setReferralStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [referralMessage, setReferralMessage] = useState('');

  // Step 2 State
  const [examsList, setExamsList] = useState<any[]>([]);
  const [targetExamIds, setTargetExamIds] = useState<string[]>([]);
  const [district, setDistrict] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 3 State
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(60);
  const [preferredLanguage, setPreferredLanguage] = useState('ta');

  useEffect(() => {
    fetch('/api/exams')
      .then(res => res.json())
      .then(data => {
        if (data && data.data && data.data.exams) {
          setExamsList(data.data.exams);
        } else if (data && data.data && Array.isArray(data.data)) {
          setExamsList(data.data);
        }
      })
      .catch(err => console.error("Failed to load exams", err));

    // Auto-fix for users stuck in onboarding due to stale session token
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data?.data?.user?.onboardingCompleted) {
          fetch('/api/onboarding/complete', { method: 'POST' })
            .then(() => {
              window.location.href = '/dashboard';
            });
        }
      })
      .catch(() => {});
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImageFile(file);
      const url = URL.createObjectURL(file);
      setProfileImage(url);
    }
  };

  const saveStep = async (step: number, data: object) => {
    const res = await fetch(`/api/onboarding/step/${step}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json?.message || `Failed to save step ${step}`);
    }
  };

  const validateReferral = async () => {
    if (!referralCode) return;
    setIsValidatingReferral(true);
    setReferralStatus('idle');
    try {
      const res = await fetch(`/api/referral/validate?code=${referralCode}`);
      const data = await res.json();
      if (data.isValid) {
        setReferralStatus('success');
        setReferralMessage(`Code applied! Referrer: ${data.referrerName}`);
      } else {
        setReferralStatus('error');
        setReferralMessage(data.message || 'Invalid code');
      }
    } catch (err) {
      setReferralStatus('error');
      setReferralMessage('Error validating code');
    } finally {
      setIsValidatingReferral(false);
    }
  };

  const handleNext = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (currentStep === 1) {
        if (hasReferral && referralStatus !== 'success') {
           setError("Please validate your referral code or disable the toggle.");
           setIsLoading(false);
           return;
        }
        await saveStep(1, { 
          fullName, 
          username, 
          phone: phone || undefined, 
          referralCode: (hasReferral && referralStatus === 'success') ? referralCode : undefined 
        });
      } else if (currentStep === 2) {
        if (targetExamIds.length === 0) {
           setError("Please select at least one target exam.");
           setIsLoading(false);
           return;
        }
        await saveStep(2, { 
          targetExamIds, 
          district: district || undefined, 
          educationLevel: educationLevel || undefined,
          // We intentionally don't send the profileImage blob URL here yet
        });
      } else if (currentStep === 3) {
        await saveStep(3, { 
          dailyGoalMinutes, 
          preferredLanguage 
        });
      } else if (currentStep === 4) {
        let uploadedUrl = undefined;
        if (profileImageFile) {
          const formData = new FormData();
          formData.append("file", profileImageFile);
          const uploadRes = await fetch("/api/media/upload", {
            method: "POST",
            body: formData
          });
          if (uploadRes.ok) {
            const data = await uploadRes.json();
            uploadedUrl = data.url;
          } else {
             console.error("Failed to upload profile picture");
          }
        }

        if (uploadedUrl) {
           await saveStep(2, {
              targetExamIds,
              district: district || undefined,
              educationLevel: educationLevel || undefined,
              profilePictureUrl: uploadedUrl
           });
        }

        await saveStep(4, { confirmed: true });
        const res = await fetch(`/api/onboarding/complete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          throw new Error(json?.message || 'Failed to complete onboarding');
        }
        window.location.href = '/user';
        return;
      }
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const toggleExam = (id: string) => {
    setTargetExamIds(prev => prev.includes(id) ? prev.filter(eId => eId !== id) : [...prev, id]);
  };

  const getLeftPanelContent = () => {
    switch (currentStep) {
      case 1: return {
        title: <>Welcome to <span className="text-blue-600">Ranko!</span> 👋</>,
        subtitle: "Let's set up your profile and get you ready to ace your exams.",
        image: onboarding1,
        cards: [
          { icon: <Target className="w-5 h-5 text-blue-600" />, title: 'Targeted Prep', desc: 'Focus on what matters.' },
          { icon: <Lock className="w-5 h-5 text-blue-600" />, title: 'Secure & Reliable', desc: 'Your data is safe with us.' },
          { icon: <BarChart3 className="w-5 h-5 text-blue-600" />, title: 'Smart Insights', desc: 'Track your mock test progress.' },
        ],
        quote: "Ranko helps thousands of students stay organized and ahead every day."
      };
      case 2: return {
        title: <>Great! Now, let's build your <span className="text-blue-600">Academic Profile</span> 🚀</>,
        subtitle: "Help us personalize your question bank and recommendations.",
        image: onboarding2,
        cards: [
          { icon: <Book className="w-5 h-5 text-blue-600" />, title: 'Syllabus Aligned', desc: 'Get content tailored to your target exams.' },
          { icon: <MapPin className="w-5 h-5 text-blue-600" />, title: 'District Leaderboards', desc: 'Compete locally and statewide.' },
          { icon: <GraduationCap className="w-5 h-5 text-blue-600" />, title: 'Adaptive Learning', desc: 'Questions matched to your education level.' },
        ],
        quote: "The personalized exam focus changed the way I prepare completely!"
      };
      case 3: return {
        title: <>Almost there! 🎉</>,
        subtitle: "Set your daily study goals and language preferences.",
        image: onboarding3,
        cards: [
          { icon: <Clock className="w-5 h-5 text-blue-600" />, title: 'Daily Goals', desc: 'Build consistent study streaks.' },
          { icon: <Languages className="w-5 h-5 text-blue-600" />, title: 'Bilingual Support', desc: 'Learn in Tamil or English.' },
          { icon: <Sparkles className="w-5 h-5 text-blue-600" />, title: 'AI Recommendations', desc: 'Smart revision planning.' },
        ],
        quote: "The bilingual content and daily streaks keep me motivated."
      };
      case 4: return {
        title: <>All set! Let's get you <span className="text-blue-600">started</span> 🚀</>,
        subtitle: "Review your details to finish setup.",
        image: onboarding4,
        cards: [
          { icon: <User className="w-5 h-5 text-blue-600" />, title: 'Personalized Experience', desc: 'Tailored for you' },
          { icon: <Sparkles className="w-5 h-5 text-blue-600" />, title: 'AI-Powered Insights', desc: 'Smarter decisions' },
          { icon: <Target className="w-5 h-5 text-blue-600" />, title: 'Exam Readiness', desc: 'Achieve your goals' },
        ],
        quote: "Ranko brings everything together so you can focus on cracking the exam."
      };
      default: return getLeftPanelContent();
    }
  };

  const leftContent = getLeftPanelContent() as any;

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
      {/* Left Panel */}
      <div className="hidden lg:flex w-[480px] xl:w-[640px] flex-col pt-10 px-10 pb-6 bg-white border-r border-gray-200 justify-between overflow-hidden">

        {/* Top Section */}
        <div className="shrink-0">
          <div className="flex items-center gap-2 mb-4">
            <Image src={rankoLogo} alt="Ranko Logo" className="h-8 w-auto" />
            <span className="text-2xl font-bold text-gray-900 tracking-tight">Ranko</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
            {leftContent?.title}
          </h1>
          <p className="text-gray-600 text-md">
            {leftContent?.subtitle}
          </p>
        </div>

        {/* Center Illustration */}
        <div className="flex-1 flex items-center justify-center relative min-h-0 my-4 overflow-hidden">
          {leftContent?.image && (
            <Image
              src={leftContent.image}
              alt="Onboarding Illustration"
              className="object-contain w-[360px] h-[360px] lg:w-[420px] lg:h-[420px]"
            />
          )}
        </div>
        
        <div className="shrink-0 mt-2 space-y-2">
            <div className="flex gap-8 p-4 rounded-2xl">
              {leftContent?.cards.map((card: any, i: number) => (
                <div key={i} className="flex-1 text-center">
                  <div className="w-10 h-10 mx-auto bg-white rounded-full shadow-sm flex items-center justify-center mb-2 border border-gray-100">
                    {card.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">{card.title}</h3>
                  <p className="text-xs text-gray-500 leading-tight">{card.desc}</p>
                </div>
              ))}
            </div>

          <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <p className="text-sm font-medium text-gray-700 italic mb-2">
              "{leftContent?.quote}"
            </p>
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white overflow-hidden">
                    <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="avatar" />
                  </div>
                ))}
              </div>
              <div className="text-right">
                <div className="flex gap-1 text-yellow-400 mb-1 justify-end">
                  {[1, 2, 3, 4, 5].map(i => <StarIcon key={i} />)}
                </div>
                <p className="text-xs text-gray-500 font-medium">Trusted by 10,000+ students</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col bg-[#F8FAFC] items-center overflow-y-auto px-4 py-4 lg:px-12 lg:py-8 w-full">
        <div className="w-full max-w-3xl my-auto bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50 shrink-0">
          <form className="w-full p-6 sm:p-10 lg:p-12" onSubmit={handleNext}>
            {/* Stepper */}
            <div className="mb-10">
              <p className="text-sm font-semibold text-gray-500 mb-4 tracking-wide uppercase">Step {currentStep} of 4</p> 
              <div className="flex items-center justify-between relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-gray-200 z-0"></div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-blue-600 z-0 transition-all duration-300" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
                {steps.map((step, i) => {
                  const isActive = step.id === currentStep;
                  const isCompleted = step.id < currentStep;
                  return (
                    <div key={step.id} className="relative z-10 flex flex-col items-center gap-2 bg-white px-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors duration-300 ${isActive ? 'bg-blue-600 text-white border-2 border-blue-600' :
                        isCompleted ? 'bg-blue-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-400'
                        }`}>
                        {isCompleted ? <Check className="w-5 h-5" /> : step.id}
                      </div>
                      <span className={`hidden sm:block text-xs font-medium ${isActive ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.name}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Content Area */}
            <div className="mb-8">
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Create your profile</h2>
                    <p className="text-base text-gray-500">Please fill in your basic details below to get started.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputGroup label="Full Name" icon={<User className="w-5 h-5 text-gray-400" />} placeholder="Enter your full name" value={fullName} onChange={e => setFullName(e.target.value)} required />
                    <InputGroup label="Username" icon={<User className="w-5 h-5 text-gray-400" />} placeholder="Enter a unique username" value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} required />
                    
                    <div className="space-y-1.5">
                      <label className="block text-sm font-semibold text-gray-700">Phone Number (Optional)</label>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-2 bg-gray-50/50 border border-gray-200 px-3 rounded-xl shrink-0">
                          <span className="text-xl">🇮🇳</span> <ChevronDown className="w-4 h-4 text-gray-500" />
                        </div>
                        <input 
                          type="tel" 
                          value={phone} 
                          onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} 
                          pattern="[0-9]*"
                          maxLength={15}
                          className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm" 
                          placeholder="Enter your phone number" 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 md:col-span-2 mt-2">
                      <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" id="hasReferral" checked={hasReferral} onChange={e => setHasReferral(e.target.checked)} className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-600 cursor-pointer" />
                        <label htmlFor="hasReferral" className="text-sm font-semibold text-gray-700 cursor-pointer">I have a referral code</label>
                      </div>
                      {hasReferral && (
                        <div className="space-y-3 p-5 bg-gray-50 border border-gray-100 rounded-2xl">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                              <div className="absolute left-4 top-1/2 -translate-y-1/2"><Sparkles className="w-5 h-5 text-gray-400" /></div>
                              <input type="text" value={referralCode} onChange={e => {setReferralCode(e.target.value.toUpperCase()); setReferralStatus('idle');}} className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm uppercase" placeholder="ENTER CODE" />
                            </div>
                            <button type="button" onClick={validateReferral} disabled={!referralCode || isValidatingReferral || referralStatus === 'success'} className="px-6 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors w-full sm:w-auto shrink-0">
                              {isValidatingReferral ? 'Validating...' : referralStatus === 'success' ? 'Applied' : 'Apply'}
                            </button>
                          </div>
                          {referralStatus === 'success' && <p className="text-sm text-green-600 font-medium flex items-center gap-1.5"><Check className="w-4 h-4"/> {referralMessage}</p>}
                          {referralStatus === 'error' && <p className="text-sm text-red-600 font-medium">{referralMessage}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8">
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Academic Profile</h2>
                    <p className="text-base text-gray-500">Help us customize your syllabus and question bank.</p>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">Target Exams <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(Select all that apply)</span></label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1">
                      {examsList.length > 0 ? examsList.map((exam: any) => {
                        const isSelected = targetExamIds.includes(exam.id);
                        return (
                          <div key={exam.id} onClick={() => toggleExam(exam.id)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 bg-white'}`}>
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                            <span className={`text-sm font-medium ${isSelected ? 'text-blue-600' : 'text-gray-600'}`}>{exam.nameEn || exam.code}</span>
                          </div>
                        )
                      }) : (
                        <p className="text-sm text-gray-500 italic">Loading exams...</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SelectGroup 
                      label="Your District" 
                      icon={<MapPin className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your district"
                      value={district}
                      onChange={setDistrict}
                      options={[
                        {value: "Chennai", label: "Chennai"},
                        {value: "Coimbatore", label: "Coimbatore"},
                        {value: "Madurai", label: "Madurai"},
                        {value: "Trichy", label: "Trichy"},
                        {value: "Salem", label: "Salem"},
                        {value: "Other", label: "Other"}
                      ]}
                      required
                    />
                    <SelectGroup 
                      label="Education Level" 
                      icon={<GraduationCap className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your current level"
                      value={educationLevel}
                      onChange={setEducationLevel}
                      options={[
                        {value: "highschool", label: "High School (10th/12th)"},
                        {value: "college", label: "College / University"},
                        {value: "graduate", label: "Graduate"},
                        {value: "professional", label: "Working Professional"}
                      ]}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Profile Picture (Optional)</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-4 p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageUpload} 
                        accept="image/*" 
                        className="hidden" 
                      />
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                        {profileImage ? (
                          <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <UploadCloud className="w-6 h-6" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-900">{profileImage ? "Change photo" : "Upload your photo"}</h4>
                        <p className="text-xs text-gray-500">JPG, PNG or SVG. Max size 2MB.</p>
                      </div>
                      <button type="button" className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50">Choose File</button>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-8">
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Study Preferences</h2>
                    <p className="text-base text-gray-500">Tailor Ranko to your study habits.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-semibold text-gray-700">Daily Study Goal <span className="text-gray-400 font-normal">(Select minutes per day)</span></label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { val: 30, label: '30 Mins', desc: 'Light Practice' },
                        { val: 60, label: '1 Hour', desc: 'Steady Pace' },
                        { val: 120, label: '2 Hours', desc: 'Intensive' },
                        { val: 240, label: '4+ Hours', desc: 'Exam Mode' },
                      ].map(goal => (
                        <div key={goal.val} onClick={() => setDailyGoalMinutes(goal.val)} className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all ${dailyGoalMinutes === goal.val ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <h4 className={`text-lg font-bold ${dailyGoalMinutes === goal.val ? 'text-blue-700' : 'text-gray-900'}`}>{goal.label}</h4>
                          <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wide">{goal.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <label className="block text-sm font-semibold text-gray-700">Preferred Content Language</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { id: 'ta', label: 'தமிழ்', desc: 'Tamil Medium', icon: <Languages className="w-5 h-5" /> },
                        { id: 'en', label: 'English', desc: 'English Medium', icon: <BookOpen className="w-5 h-5" /> },
                        { id: 'bilingual', label: 'Bilingual', desc: 'Both Languages', icon: <Globe className="w-5 h-5" /> },
                      ].map(lang => (
                        <div key={lang.id} onClick={() => setPreferredLanguage(lang.id)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${preferredLanguage === lang.id ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}>
                          <div className={`flex items-center justify-center shrink-0 ${preferredLanguage === lang.id ? 'text-blue-600' : 'text-gray-400'}`}>
                            {lang.icon}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold">{lang.label}</span>
                            <span className="text-xs opacity-80">{lang.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Review & Complete</h2>
                    <p className="text-base text-gray-500">Please review your information before jumping into Ranko.</p>
                  </div>

                  <div className="space-y-3">
                    <SummaryCard title="Account Information" onEdit={() => setCurrentStep(1)}>
                      <SummaryItem icon={<User />} label="Full Name" value={fullName || 'Not provided'} />
                      <SummaryItem icon={<User />} label="Username" value={username || 'Not provided'} />
                      <SummaryItem icon={<Phone />} label="Phone Number" value={phone || 'Not provided'} />
                    </SummaryCard>

                    <SummaryCard title="Academic Profile" onEdit={() => setCurrentStep(2)}>
                      <SummaryItem icon={<Target />} label="Target Exams" value={`${targetExamIds.length} Selected`} />
                      <SummaryItem icon={<MapPin />} label="District" value={district || 'Not selected'} />
                      <SummaryItem icon={<GraduationCap />} label="Education Level" value={educationLevel === 'highschool' ? 'High School' : educationLevel === 'college' ? 'College' : educationLevel === 'graduate' ? 'Graduate' : educationLevel === 'professional' ? 'Professional' : 'Not selected'} />
                    </SummaryCard>

                    <SummaryCard title="Study Preferences" onEdit={() => setCurrentStep(3)}>
                      <SummaryItem icon={<Clock />} label="Daily Goal" value={`${dailyGoalMinutes} Minutes`} />
                      <SummaryItem icon={<Languages />} label="Language" value={preferredLanguage === 'ta' ? 'Tamil' : preferredLanguage === 'en' ? 'English' : 'Bilingual'} />
                    </SummaryCard>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100 mt-4">
                    <Check className="w-4 h-4 text-green-600 shrink-0" />
                    <p className="text-xs text-green-800">Your profile is ready. You can always update these details later in Settings.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                <span className="shrink-0">⚠️</span> {error}
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-8 border-t border-gray-100">
              {currentStep > 1 ? (
                <button type="button" onClick={handleBack} disabled={isLoading} className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors flex justify-center items-center gap-2 disabled:opacity-50">
                  <ArrowLeft className="w-5 h-5" /> Back
                </button>
              ) : <div className="hidden sm:block"></div>}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto px-8 py-3 text-lg rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                {currentStep === 4 ? 'Complete Setup' : 'Continue'}
                {!isLoading && <ArrowRight className="w-5 h-5" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function InputGroup({ label, icon, placeholder, type = "text", value, onChange, required, pattern }: { label: string, icon: React.ReactNode, placeholder: string, type?: string, value?: string, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void, required?: boolean, pattern?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2">{icon}</div>
        <input required={required} type={type} pattern={pattern} value={value} onChange={onChange} className="w-full pl-12 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm" placeholder={placeholder} />
      </div>
    </div>
  )
}

function SelectGroup({ label, icon, placeholder, options = [], value, onChange, required }: { label: string, icon: React.ReactNode, placeholder: string, options?: {value: string, label: string}[], value?: string, onChange?: (val: string) => void, required?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find(o => o.value === currentValue)?.label || placeholder;

  return (
    <div className="space-y-1.5" ref={dropdownRef}>
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      <div className="relative">
        {/* Hidden required input for native form validation */}
        <input type="text" className="opacity-0 absolute w-px h-px -z-10" required={required} value={currentValue} onChange={() => {}} tabIndex={-1} />
        
        <div 
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full pl-12 pr-10 py-3 bg-gray-50/50 border ${isOpen ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-gray-200'} rounded-xl text-sm flex items-center cursor-pointer transition-all ${currentValue ? 'text-gray-900' : 'text-gray-500'}`}
        >
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>
          <span className="truncate">{selectedLabel}</span>
          <ChevronDown className={`w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
        
        {isOpen && (
          <div className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] py-1.5 max-h-60 overflow-y-auto">
            {options.map((opt, i) => (
              <div 
                key={i} 
                onClick={() => {
                  if (onChange) onChange(opt.value);
                  else setInternalValue(opt.value);
                  setIsOpen(false);
                }}
                className={`px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between ${currentValue === opt.value ? 'bg-blue-50/50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                {opt.label}
                {currentValue === opt.value && <Check className="w-4 h-4 text-blue-600" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryCard({ title, children, onEdit }: { title: string, children: React.ReactNode, onEdit: () => void }) {
  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm">
      <div className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <button type="button" onClick={onEdit} className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-blue-700">
          <Edit2 className="w-3.5 h-3.5" /> Edit
        </button>
      </div>
      <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {children}
      </div>
    </div>
  )
}

function SummaryItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
        {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 font-medium mb-0.5">{label}</span>
        <span className="text-sm font-semibold text-gray-900">{value}</span>
      </div>
    </div>
  )
}

function StarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" />
    </svg>
  )
}
