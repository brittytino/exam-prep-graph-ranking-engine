'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Check, Eye, EyeOff, UploadCloud, ChevronDown, User, Mail, Briefcase,
  Calendar, Book, MonitorPlay, FileText, CheckSquare, BarChart3, FileBadge,
  Box, Monitor, Moon, Sun, Lock, Building, Phone, Globe, Edit2, Bell,
  Sparkles, Shield, Users, Zap, LayoutDashboard, Target, ArrowRight, ArrowLeft
} from 'lucide-react';

import onboarding1 from '@/app/assets/Onboarding/onboarding1.png';
import onboarding2 from '@/app/assets/Onboarding/onboarding2.png';
import onboarding3 from '@/app/assets/Onboarding/onboarding3.png';
import onboarding4 from '@/app/assets/Onboarding/onboarding4.png';
import rankoLogo from '@/app/assets/Ranko-logo.png';

const steps = [
  { id: 1, name: 'Account Info' },
  { id: 2, name: 'Profile Info' },
  { id: 3, name: 'Preferences' },
  { id: 4, name: 'Complete' },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1 State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [country, setCountry] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2 State
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [industry, setIndustry] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 3 State
  const [primaryGoal, setPrimaryGoal] = useState('productivity');
  const [usageFrequency, setUsageFrequency] = useState('');
  const [features, setFeatures] = useState<string[]>(['courses', 'tests', 'analytics']);
  const [contentInterest, setContentInterest] = useState('video');
  const [theme, setTheme] = useState('light');
  const [timezone, setTimezone] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfileImage(url);
    }
  };

  const saveStep = async (step: number, data: object) => {
    const res = await fetch(`${API_URL}/api/onboarding/step/${step}`, {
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

  const handleNext = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (currentStep === 1) {
        if (email !== confirmEmail) {
          setError("Emails do not match.");
          setIsLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          setIsLoading(false);
          return;
        }
        await saveStep(1, { fullName, username, email, password, phone: phone || undefined, company: company || undefined, role: role || undefined, country: country || undefined });
      } else if (currentStep === 2) {
        await saveStep(2, { dateOfBirth: dateOfBirth || undefined, gender: gender || undefined, education: education || undefined, experience: experience || undefined, industry: industry || undefined, department: department || undefined, bio: bio || undefined, profilePictureUrl: profileImage || undefined });
      } else if (currentStep === 3) {
        await saveStep(3, { primaryGoal, usageFrequency: usageFrequency || undefined, features, contentInterest, theme, timezone: timezone || undefined });
      } else if (currentStep === 4) {
        await saveStep(4, { confirmed: true });
        const res = await fetch(`${API_URL}/api/onboarding/complete`, {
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

  const toggleFeature = (feature: string) => {
    setFeatures(prev => prev.includes(feature) ? prev.filter(f => f !== feature) : [...prev, feature]);
  };

  const getLeftPanelContent = () => {
    switch (currentStep) {
      case 1: return {
        title: <>Welcome to <span className="text-blue-600">Ranko!</span> 👋</>,
        subtitle: "Let's get you all set up and ready to achieve more together.",
        image: onboarding1,
        cards: [
          { icon: <Zap className="w-5 h-5 text-blue-600" />, title: 'Personalized', desc: 'Tailored experience just for you.' },
          { icon: <Shield className="w-5 h-5 text-blue-600" />, title: 'Secure & Reliable', desc: 'Your data is safe with us.' },
          { icon: <BarChart3 className="w-5 h-5 text-blue-600" />, title: 'Smart Insights', desc: 'Track, analyze and grow seamlessly.' },
        ],
        quote: "Ranko helps thousands of learners and professionals to stay organized and ahead every day."
      };
      case 2: return {
        title: <>Great! Now, let's know more about you 🚀</>,
        subtitle: "Help us personalize your experience better.",
        image: onboarding2,
        cards: [
          { icon: <User className="w-5 h-5 text-blue-600" />, title: 'Personalized Experience', desc: 'Get content & insights that matter to you.' },
          { icon: <Shield className="w-5 h-5 text-blue-600" />, title: 'Smarter Recommendations', desc: 'We\'ll suggest the best resources for you.' },
          { icon: <Target className="w-5 h-5 text-blue-600" />, title: 'Track & Achieve Your Goals', desc: 'Stay on top of your learning journey.' },
        ],
        quote: "Ranko transformed the way our team learns and collaborates. Highly recommended!"
      };
      case 3: return {
        title: <>Almost there! 🎉</>,
        subtitle: "Tell us your preferences so we can customize Ranko just for you.",
        image: onboarding3,
        cards: [
          { icon: <LayoutDashboard className="w-5 h-5 text-blue-600" />, title: 'Personalized Dashboard', desc: 'Everything you need, just a click away.' },
          { icon: <Bell className="w-5 h-5 text-blue-600" />, title: 'Smart Notifications', desc: 'Stay updated with what matters.' },
          { icon: <Lock className="w-5 h-5 text-blue-600" />, title: 'Secure & Private', desc: 'Your data is protected with top-level security.' },
        ],
        quote: "Ranko made onboarding our team effortless and the experience is top-notch!"
      };
      case 4: return {
        title: <>All set! Let's get you <span className="text-blue-600">started</span> 🚀</>,
        subtitle: "Review your details to finish setup.",
        image: onboarding4,
        cards: [
          { icon: <User className="w-5 h-5 text-blue-600" />, title: 'Personalized Experience', desc: 'Tailored for you' },
          { icon: <Sparkles className="w-5 h-5 text-blue-600" />, title: 'AI-Powered Insights', desc: 'Smarter decisions' },
          { icon: <Users className="w-5 h-5 text-blue-600" />, title: 'Seamless Collaboration', desc: 'Work together' },
        ],
        quote: "Ranko brings everything together so you can focus on what truly matters."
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
          {leftContent?.cardsTitle ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">{leftContent.cardsTitle}</h3>
              <div className="grid grid-cols-2 gap-4">
                {leftContent?.cards.map((card: any, i: number) => (
                  <div key={i} className="flex flex-col">
                    <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mb-2">
                      {React.cloneElement(card.icon as React.ReactElement<any>, { className: 'w-4 h-4' })}
                    </div>
                    <h4 className="font-semibold text-gray-900 text-xs mb-1">{card.title}</h4>
                    <p className="text-[10px] text-gray-500">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex gap-8 p-4  rounded-2xl ">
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
          )}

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
                <div className="flex gap-1 text-yellow-400 mb-1">
                  {[1, 2, 3, 4, 5].map(i => <StarIcon key={i} />)}
                </div>
                <p className="text-xs text-gray-500 font-medium">Trusted by 10,000+ users</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col bg-[#F8FAFC] items-center overflow-y-auto px-2 py-2 lg:px-8 lg:py-4 ">
        <div className="w-full max-w-5xl my-auto bg-white rounded-3xl border border-gray-200  shrink-0">
          <form className="w-full p-4 sm:p-6" onSubmit={handleNext}>
            {/* Stepper */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-3">Step {currentStep} of 4</p> 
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
                      <span className={`text-xs font-medium ${isActive ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.name}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Content Area */}
            <div className="mb-2">
              {currentStep === 1 && (
                <div className="space-y-3">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h2>
                    <p className="text-sm text-gray-500">Please fill in the details below to get started.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <InputGroup label="Full Name" icon={<User className="w-5 h-5 text-gray-400" />} placeholder="Enter your full name" value={fullName} onChange={e => setFullName(e.target.value)} required />
                    <InputGroup label="Username" icon={<User className="w-5 h-5 text-gray-400" />} placeholder="Enter your preferred username" value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} required />
                    <InputGroup label="Work Email" type="email" pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$" icon={<Mail className="w-5 h-5 text-gray-400" />} placeholder="Enter your work email" value={email} onChange={e => setEmail(e.target.value)} required />
                    <InputGroup label="Confirm Email" type="email" pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$" icon={<Mail className="w-5 h-5 text-gray-400" />} placeholder="Confirm your work email" value={confirmEmail} onChange={e => setConfirmEmail(e.target.value)} required />

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">Password</label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2"><Lock className="w-5 h-5 text-gray-400" /></div>
                        <input required type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-12 pr-12 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all" placeholder="Create a strong password" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      <p className="text-xs text-green-600 flex items-center gap-1 mt-1"><Check className="w-3 h-3" /> Min. 8 characters with uppercase, number & special character</p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">Confirm Password</label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2"><Lock className="w-5 h-5 text-gray-400" /></div>
                        <input required type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full pl-12 pr-12 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all" placeholder="Confirm your password" />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <InputGroup label="Company / Organization Name" icon={<Building className="w-5 h-5 text-gray-400" />} placeholder="Enter your company or organization name" value={company} onChange={e => setCompany(e.target.value)} />

                    <SelectGroup 
                      label="Your Role" 
                      icon={<Briefcase className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your role" 
                      value={role}
                      onChange={setRole}
                      options={[
                        {value: "student", label: "Student"},
                        {value: "educator", label: "Educator / Teacher"},
                        {value: "professional", label: "Professional"},
                        {value: "freelancer", label: "Freelancer"},
                        {value: "administrator", label: "Administrator"},
                        {value: "other", label: "Other"}
                      ]}
                    />

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">Phone Number (Optional)</label>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-2 bg-gray-50/50 border border-gray-200 px-4 rounded-xl shrink-0">
                          <span className="text-xl">🇮🇳</span> <ChevronDown className="w-4 h-4 text-gray-500" />
                        </div>
                        <input 
                          type="tel" 
                          value={phone} 
                          onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} 
                          pattern="[0-9]*"
                          maxLength={15}
                          className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all" 
                          placeholder="Enter your phone number" 
                        />
                      </div>
                    </div>

                    <SelectGroup 
                      label="Country" 
                      icon={<Globe className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your country" 
                      value={country}
                      onChange={setCountry}
                      options={[
                        {value: "us", label: "United States"},
                        {value: "uk", label: "United Kingdom"},
                        {value: "in", label: "India"},
                        {value: "ca", label: "Canada"},
                        {value: "au", label: "Australia"},
                        {value: "de", label: "Germany"},
                        {value: "fr", label: "France"},
                        {value: "sg", label: "Singapore"},
                        {value: "other", label: "Other"}
                      ]}
                    />
                  </div>

                  <div className="flex items-start gap-3 mt-2 pt-2 border-t border-gray-100">
                    <input type="checkbox" required className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-600 cursor-pointer" />
                    <label className="text-sm text-gray-600 leading-relaxed">
                      I agree to the <a href="#" className="text-blue-600 font-medium hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 font-medium hover:underline">Privacy Policy</a>.
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-3">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Tell us about your profile</h2>
                    <p className="text-sm text-gray-500">This information will help us personalize your Ranko experience.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <InputGroup label="Date of Birth" type="date" icon={<Calendar className="w-5 h-5 text-gray-400" />} placeholder="Select your date of birth" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} />
                    <SelectGroup 
                      label="Gender" 
                      icon={<User className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your gender"
                      value={gender}
                      onChange={setGender}
                      options={[
                        {value: "male", label: "Male"},
                        {value: "female", label: "Female"},
                        {value: "non-binary", label: "Non-binary"},
                        {value: "prefer-not", label: "Prefer not to say"}
                      ]}
                    />
                    <SelectGroup 
                      label="Highest Education" 
                      icon={<Book className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your highest education"
                      value={education}
                      onChange={setEducation}
                      options={[
                        {value: "highschool", label: "High School"},
                        {value: "bachelors", label: "Bachelor's Degree"},
                        {value: "masters", label: "Master's Degree"},
                        {value: "phd", label: "PhD"},
                        {value: "diploma", label: "Diploma / Certificate"},
                        {value: "other", label: "Other"}
                      ]}
                    />
                    <SelectGroup 
                      label="Years of Experience" 
                      icon={<Briefcase className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your experience range"
                      value={experience}
                      onChange={setExperience}
                      options={[
                        {value: "0-2", label: "0-2 years"},
                        {value: "3-5", label: "3-5 years"},
                        {value: "6-10", label: "6-10 years"},
                        {value: "11+", label: "11+ years"}
                      ]}
                    />
                    <SelectGroup 
                      label="Your Industry" 
                      icon={<Building className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your industry"
                      value={industry}
                      onChange={setIndustry}
                      options={[
                        {value: "tech", label: "Technology / IT"},
                        {value: "education", label: "Education"},
                        {value: "finance", label: "Finance"},
                        {value: "healthcare", label: "Healthcare"},
                        {value: "marketing", label: "Marketing / Media"},
                        {value: "manufacturing", label: "Manufacturing"},
                        {value: "other", label: "Other"}
                      ]}
                    />
                    <SelectGroup 
                      label="Functional Area / Department" 
                      icon={<Box className="w-5 h-5 text-gray-400" />} 
                      placeholder="Select your department"
                      value={department}
                      onChange={setDepartment}
                      options={[
                        {value: "engineering", label: "Engineering"},
                        {value: "product", label: "Product Management"},
                        {value: "sales", label: "Sales"},
                        {value: "marketing", label: "Marketing"},
                        {value: "hr", label: "HR"},
                        {value: "operations", label: "Operations"},
                        {value: "other", label: "Other"}
                      ]}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Bio (Optional)</label>
                    <div className="relative">
                      <div className="absolute left-4 top-4"><Edit2 className="w-5 h-5 text-gray-400" /></div>
                      <textarea value={bio} onChange={e => setBio(e.target.value.slice(0, 250))} className="w-full pl-12 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all min-h-[80px] text-sm" placeholder="Tell us a little bit about yourself..."></textarea>
                      <div className="absolute bottom-4 right-4 text-xs text-gray-400">{bio.length}/250</div>
                    </div>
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
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Set your preferences</h2>
                    <p className="text-sm text-gray-500">Help us tailor Ranko to match your needs and work style.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <label className="block text-sm font-semibold text-gray-700">What is your primary goal with Ranko? <span className="text-gray-400 font-normal">(Select one)</span></label>

                        {[
                          { id: 'productivity', title: 'Improve productivity', desc: 'Manage tasks, track progress and get more done.', icon: <Target className="w-5 h-5" /> },
                          { id: 'learning', title: 'Track learning & progress', desc: 'Monitor learning, tests and performance.', icon: <BarChart3 className="w-5 h-5" /> },
                          { id: 'team', title: 'Manage team & employees', desc: 'Collaborate and manage team activities.', icon: <Users className="w-5 h-5" /> },
                        ].map(goal => (
                          <div key={goal.id} onClick={() => setPrimaryGoal(goal.id)} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${primaryGoal === goal.id ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${primaryGoal === goal.id ? 'border-blue-600' : 'border-gray-300'}`}>
                              {primaryGoal === goal.id && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                            </div>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${primaryGoal === goal.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                              {goal.icon}
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900">{goal.title}</h4>
                              <p className="text-xs text-gray-500 mt-0.5">{goal.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <SelectGroup 
                        label="How often do you plan to use Ranko?" 
                        icon={<Calendar className="w-5 h-5 text-gray-400" />} 
                        placeholder="Select frequency"
                        value={usageFrequency}
                        onChange={setUsageFrequency}
                        options={[
                          {value: "daily", label: "Daily"},
                          {value: "weekly", label: "Weekly"},
                          {value: "monthly", label: "Monthly"},
                          {value: "rarely", label: "Rarely"}
                        ]}
                      />

                      <div className="space-y-3">
                        <label className="block text-sm font-semibold text-gray-700">Which features are you most interested in? <span className="text-gray-400 font-normal">(Select all that apply)</span></label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: 'courses', label: 'Courses & Learning', icon: <Book className="w-4 h-4" /> },
                            { id: 'team', label: 'Team Management', icon: <Users className="w-4 h-4" /> },
                            { id: 'tests', label: 'Tests & Assessments', icon: <CheckSquare className="w-4 h-4" /> },
                            { id: 'certs', label: 'Certificates', icon: <FileBadge className="w-4 h-4" /> },
                            { id: 'analytics', label: 'Analytics & Reports', icon: <BarChart3 className="w-4 h-4" /> },
                            { id: 'integrations', label: 'Integrations', icon: <Box className="w-4 h-4" /> },
                          ].map(feature => {
                            const isSelected = features.includes(feature.id);
                            return (
                              <div key={feature.id} onClick={() => toggleFeature(feature.id)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}>
                                <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 bg-white'}`}>
                                  {isSelected && <Check className="w-3 h-3" />}
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <div className={`flex items-center justify-center shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`}>
                                    {React.cloneElement(feature.icon as React.ReactElement<any>, { className: 'w-4 h-4' })}
                                  </div>
                                  <span className={`text-sm font-medium ${isSelected ? 'text-blue-600' : 'text-gray-600'}`}>{feature.label}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-gray-100">
                    <label className="block text-sm font-semibold text-gray-700">What type of content are you most interested in?</label>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { id: 'video', label: 'Video Lessons', icon: <MonitorPlay className="w-4 h-4" /> },
                        { id: 'articles', label: 'Articles & Guides', icon: <FileText className="w-4 h-4" /> },
                        { id: 'quizzes', label: 'Quizzes', icon: <CheckSquare className="w-4 h-4" /> },
                        { id: 'live', label: 'Live Sessions', icon: <Users className="w-4 h-4" /> },
                        { id: 'others', label: 'Others', icon: <Box className="w-4 h-4" /> },
                      ].map(type => (
                        <div key={type.id} onClick={() => setContentInterest(type.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border cursor-pointer transition-all ${contentInterest === type.id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}>
                          {type.icon}
                          <span className="text-sm font-medium">{type.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">Choose your theme preference</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: 'light', label: 'Light', desc: 'Clean and bright', icon: <Sun className="w-6 h-6" /> },
                          { id: 'dark', label: 'Dark', desc: 'Easy on the eyes', icon: <Moon className="w-6 h-6" /> },
                          { id: 'system', label: 'System', desc: 'Match my system', icon: <Monitor className="w-6 h-6" /> },
                        ].map(t => (
                          <div key={t.id} onClick={() => setTheme(t.id)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${theme === t.id ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                            <div className={`flex items-center justify-center shrink-0 ${theme === t.id ? 'text-gray-600' : 'text-gray-400'}`}>
                              {t.icon}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-gray-900">{t.label}</span>
                              <span className="text-[10px] text-gray-400 mt-0.5 leading-tight">{t.desc}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <SelectGroup 
                        label="Timezone" 
                        icon={<Globe className="w-5 h-5 text-gray-400" />} 
                        placeholder="(GMT+05:30) Asia/Kolkata"
                        value={timezone}
                        onChange={setTimezone}
                        options={[
                          {value: "PST", label: "(GMT-08:00) Pacific Time"},
                          {value: "EST", label: "(GMT-05:00) Eastern Time"},
                          {value: "GMT", label: "(GMT+00:00) London"},
                          {value: "IST", label: "(GMT+05:30) Asia/Kolkata"},
                          {value: "SGT", label: "(GMT+08:00) Singapore"},
                          {value: "JST", label: "(GMT+09:00) Tokyo"},
                          {value: "AEST", label: "(GMT+10:00) Sydney"}
                        ]}
                      />
                    </div>
                  </div>

                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Review & complete your setup</h2>
                    <p className="text-sm text-gray-500">Please review your information below. You can go back and edit if needed.</p>
                  </div>

                  <div className="space-y-3">
                    <SummaryCard title="Account Information" onEdit={() => setCurrentStep(1)}>
                      <SummaryItem icon={<User />} label="Full Name" value="Tino Bittiy" />
                      <SummaryItem icon={<Mail />} label="Work Email" value="tino.bittiy@acme.com" />
                      <SummaryItem icon={<User />} label="Username" value="tinobittiy" />
                      <SummaryItem icon={<Phone />} label="Phone Number" value="+91 98765 43210" />
                    </SummaryCard>

                    <SummaryCard title="Profile Information" onEdit={() => setCurrentStep(2)}>
                      <SummaryItem icon={<Building />} label="Industry" value="Education" />
                      <SummaryItem icon={<Briefcase />} label="Role" value="Administrator" />
                      <SummaryItem icon={<Calendar />} label="Experience" value="5-8 Years" />
                      <SummaryItem icon={<Box />} label="Department" value="Product Management" />
                    </SummaryCard>

                    <SummaryCard title="Preferences" onEdit={() => setCurrentStep(3)}>
                      <SummaryItem icon={<Target />} label="Primary Goal" value="Improve productivity" />
                      <SummaryItem icon={<Calendar />} label="Use Frequency" value="Daily" />
                      <SummaryItem icon={<Sparkles />} label="Top Features" value="Courses, Tests, Analytics, Team Management" />
                      <SummaryItem icon={<MonitorPlay />} label="Content Interests" value="Video Lessons, Articles & Guides" />
                    </SummaryCard>

                    <SummaryCard title="System Preferences" onEdit={() => setCurrentStep(3)}>
                      <SummaryItem icon={<Sun />} label="Theme" value="Light" />
                      <SummaryItem icon={<Globe />} label="Timezone" value="(GMT+05:30) Asia/Kolkata" />
                      <SummaryItem icon={<Bell />} label="Notifications" value="Email, In-app" />
                      <SummaryItem icon={<Globe />} label="Language" value="English (US)" />
                    </SummaryCard>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100 mt-4">
                    <Check className="w-4 h-4 text-green-600 shrink-0" />
                    <p className="text-xs text-green-800">Your information is secure and encrypted. You can update these details anytime from Settings.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mx-1 mb-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                <span className="shrink-0">⚠️</span> {error}
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              {currentStep > 1 ? (
                <button onClick={handleBack} disabled={isLoading} className="px-5 py-2 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50">
                  <ArrowLeft className="w-5 h-5" /> Back
                </button>
              ) : <div></div>}

              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-md shadow-blue-200 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                {currentStep === 4 ? 'Complete Setup' : 'Continue'}
                {!isLoading && <ArrowRight className="w-5 h-5" />}
              </button>
            </div>

            {currentStep === 4 && (
              <p className="text-center text-xs text-gray-500 mt-4">
                By clicking, you agree to our <a href="#" className="text-blue-600 font-medium hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 font-medium hover:underline">Privacy Policy</a>.
              </p>
            )}

            {currentStep === 1 && (
              <p className="text-center text-[14px] text-gray-500 mt-3">
                Already have an account? <a href="#" className="text-blue-600 font-medium hover:underline">Sign in</a>
              </p>
            )}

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
      <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <button onClick={onEdit} className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-blue-700">
          <Edit2 className="w-3.5 h-3.5" /> Edit
        </button>
      </div>
      <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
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
