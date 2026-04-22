import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { LogIn, LogOut, BookOpen, LayoutDashboard, BrainCircuit, GraduationCap, Home, Search, Bookmark, History, Menu, X, ChevronRight, PlayCircle, FileText, CheckCircle2, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { collection, getDocs, query, orderBy, setDoc, doc, limit, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Markdown from 'react-markdown';
import ReactPlayer from 'react-player';

// --- Seed Data Helper ---
async function seedInitialData() {
  try {
    const subjectsRef = collection(db, 'subjects');
    const snapshot = await getDocs(query(subjectsRef, limit(1)));
    
    if (snapshot.empty) {
      const initialSubjects = [
        { id: 'english', name: 'English', code: 'ENG-10', order: 1, color: 'bg-blue-500' },
        { id: 'nepali', name: 'Nepali', code: 'NEP-10', order: 2, color: 'bg-red-500' },
        { id: 'math', name: 'Mathematics', code: 'MAT-10', order: 3, color: 'bg-green-500' },
        { id: 'science', name: 'Science', code: 'SCI-10', order: 4, color: 'bg-purple-500' },
        { id: 'social', name: 'Social Studies', code: 'SOC-10', order: 5, color: 'bg-orange-500' },
        { id: 'computer', name: 'Computer Science', code: 'COM-10', order: 6, color: 'bg-indigo-500' },
      ];

      for (const sub of initialSubjects) {
        try {
          await setDoc(doc(db, 'subjects', sub.id), sub);
          
          await setDoc(doc(db, 'subjects', sub.id, 'chapters', 'ch1'), {
            title: 'Introduction to ' + sub.name,
            content: `## Welcome to ${sub.name}\nThis is the first chapter of ${sub.name}. Study hard for your SEE exams!\n\n### Learning Objectives\n- Understand the basics of ${sub.name}\n- Review key concepts for SEE\n- Practice model questions`,
            order: 1,
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            timestamps: [
              { label: 'Introduction', time: 0 },
              { label: 'Key Objectives', time: 10 },
              { label: 'Topic Breakdown', time: 25 },
              { label: 'Conclusion', time: 45 }
            ],
            pdfUrl: '#',
            createdAt: new Date().toISOString()
          });
        } catch (e) {
          console.error(`Failed to seed subject ${sub.id}:`, e);
        }
      }
    }
  } catch (error) {
    console.warn("Seeding logic encountered an error (likely permissions).", error);
  }
}

// --- Components ---

function Navbar() {
  const { user, profile, login, logout, isAdmin } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-bold text-xl text-white">
            P
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black leading-tight">Pravat H.S.S.</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Student Prep</span>
          </div>
        </Link>

        {/* Global Search - Desktop */}
        <div className="hidden flex-1 px-8 lg:block">
          <div className="relative mx-auto max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search subjects, notes, questions..."
              className="w-full bg-muted pl-8 md:w-[300px] lg:w-[400px]"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <div className="hidden items-center space-x-4 md:flex">
                <Link to="/see-prep">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <GraduationCap className="h-4 w-4" />
                    SEE Prep
                  </Button>
                </Link>
                <Link to="/ai-tutor">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <BrainCircuit className="h-4 w-4" />
                    AI Tutor
                  </Button>
                </Link>
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-xs font-medium">{profile?.displayName}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{profile?.role}</p>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photoURL || ''} />
                    <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
                  </Avatar>
                </div>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
              <Sheet>
                <SheetTrigger>
                  <div className="md:hidden">
                    <Button variant="ghost" size="icon">
                      <Menu className="h-6 w-6" />
                    </Button>
                  </div>
                </SheetTrigger>
                <SheetContent side="right">
                  <div className="flex flex-col space-y-4 pt-10">
                    <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
                      <LayoutDashboard className="h-5 w-5" /> Dashboard
                    </Link>
                    <Link to="/ai-tutor" className="flex items-center gap-2 text-lg font-semibold">
                      <BrainCircuit className="h-5 w-5" /> AI Tutor
                    </Link>
                    <Link to="/see-prep" className="flex items-center gap-2 text-lg font-semibold">
                      <GraduationCap className="h-5 w-5" /> SEE Prep
                    </Link>
                    <Button onClick={logout} variant="destructive">Logout</Button>
                  </div>
                </SheetContent>
              </Sheet>
            </>
          ) : (
            <Button onClick={login} className="gap-2">
              <LogIn className="h-4 w-4" /> Login
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}

// --- Pages ---

function Dashboard() {
  const { profile } = useAuth();
  const [subjects, setSubjects] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchSubjects() {
      try {
        await seedInitialData();
      } catch (error) {
        console.warn('Initial seeding skipped or failed:', error);
      }

      try {
        const q = query(collection(db, 'subjects'), orderBy('order'));
        const snapshot = await getDocs(q);
        setSubjects(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Error fetching subjects:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchSubjects();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  if (subjects.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="mx-auto w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mb-6">
          <BookOpen className="h-12 w-12 text-slate-300" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Curriculum Not Loaded</h2>
        <p className="text-slate-500 mt-2 max-w-sm mx-auto font-medium">
          The study materials are currently being prepared. If you are an admin, please verify your setup.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button onClick={() => window.location.reload()} variant="outline" className="rounded-xl font-bold">Retry Loading</Button>
          <Link to="/ai-tutor">
             <Button className="rounded-xl font-bold bg-indigo-600">Ask AI Tutor</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-8 px-4 py-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-black text-slate-900">Namaste, {profile?.displayName?.split(' ')[0]}! 👋</h1>
          <Badge variant="secondary" className="bg-primary/10 text-primary font-bold uppercase py-1">Class 10-A</Badge>
        </div>
        <div className="hidden md:flex gap-4">
           <Button variant="outline" className="rounded-xl font-bold border-slate-200">🇳🇵 Nepali</Button>
        </div>
      </header>

      {/* Top Highlight Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <CardContent className="p-6 h-full flex flex-col justify-between">
            <div className="text-xs font-bold opacity-80 uppercase tracking-wider">Overall Progress</div>
            <div className="text-4xl font-black my-2">78%</div>
            <div className="w-full bg-white/20 h-2 rounded-full mt-2">
              <div className="bg-white h-full rounded-full" style={{ width: '78%' }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-emerald-500 bg-white">
          <CardContent className="p-6 h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Current Streak</div>
              <span className="text-2xl">🔥</span>
            </div>
            <div className="text-4xl font-black text-slate-900 my-2">12 Days</div>
            <div className="text-xs text-slate-500">Keep it up! 3 days to next badge.</div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-100">
          <CardContent className="p-6 h-full flex flex-col justify-between">
            <div className="text-xs font-bold text-orange-600 uppercase tracking-tight mb-1">SEE 2081 COUNTDOWN</div>
            <div className="text-4xl font-black text-orange-700">42 Days Left</div>
            <div className="mt-2 flex items-center justify-between">
               <span className="text-[10px] uppercase font-bold text-orange-500">Exam Starts Baisakh 15</span>
               <Button size="sm" variant="outline" className="h-7 text-[10px] font-bold border-orange-200 hover:bg-orange-100 text-orange-700">View Routine</Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
          <motion.div key={subject.id} whileHover={{ y: -4 }}>
            <Link to={`/subject/${subject.id}`}>
              <Card className="h-full cursor-pointer overflow-hidden border border-slate-100 transition-all hover:shadow-xl hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div className="flex flex-col">
                    <CardTitle className="text-lg font-black">{subject.name}</CardTitle>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{subject.code || 'SEE-10'}</p>
                  </div>
                  <div className={`${subject.color} rounded-2xl p-3 text-white shadow-lg`}>
                    <BookOpen className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex-1">
                         <p className="text-xs font-black">Chapter 1: Units</p>
                         <p className="text-[10px] text-slate-500">85% Complete</p>
                      </div>
                      <div className="h-2 w-12 bg-slate-200 rounded-full overflow-hidden">
                        <div className="bg-primary h-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-50 justify-between px-6 py-4 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">12 Lessons</span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-primary uppercase">
                    Continue <ChevronRight className="h-3 w-3" />
                  </div>
                </CardFooter>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="font-black">Recent Activity</CardTitle>
            <CardDescription className="font-medium">Your latest study sessions and quiz attempts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-2xl bg-slate-50 border border-slate-100 p-3 transition-colors hover:bg-white">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <History className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">Mathematics: Algebra Quiz</p>
                  <p className="text-xs text-slate-500 font-medium">2 hours ago • Scored 8/10</p>
                </div>
                <Badge variant="outline" className="rounded-lg border-slate-200 font-bold bg-white">Review</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="font-black">AI Tutor Insights</CardTitle>
            <CardDescription className="font-medium">Personalized recommendations based on your performance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-indigo-50/50 border border-indigo-100 p-5 text-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-[10px]">🤖</div>
                <p className="font-black text-indigo-700 uppercase tracking-wide">Focused Practice Needed</p>
              </div>
              <p className="text-slate-600 leading-relaxed">
                You've been struggling with "Trigonometry" lately. Our AI suggests revisiting Chapter 8 notes and watching the video lesson.
              </p>
              <Button size="sm" className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl h-11" variant="default">Help me with Trigonometry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, updateProfile } = useAuth();
  const [chapters, setChapters] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const isBookmarked = profile?.bookmarks?.includes(id);

  const toggleBookmark = async () => {
    const currentBookmarks = profile?.bookmarks || [];
    const newBookmarks = isBookmarked 
      ? currentBookmarks.filter((b: string) => b !== id)
      : [...currentBookmarks, id];
    await updateProfile({ bookmarks: newBookmarks });
  };

  React.useEffect(() => {
    async function fetchChapters() {
      const q = query(collection(db, 'subjects', id!, 'chapters'), orderBy('order'));
      const snapshot = await getDocs(q);
      setChapters(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }
    fetchChapters();
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-primary">Dashboard</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-foreground capitalize">{id}</span>
      </div>

      <header className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight capitalize text-slate-900">{id}</h1>
          <p className="text-lg text-slate-500 font-medium">Full curriculum guide for Pravat Secondary School.</p>
        </div>
        <div className="flex gap-3">
          <Button variant={isBookmarked ? "default" : "outline"} className="gap-2 rounded-xl font-bold h-11 px-6 shadow-sm" onClick={toggleBookmark}>
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} /> 
            {isBookmarked ? 'Bookmarked' : 'Bookmark Content'}
          </Button>
          <Link to="/see-prep">
            <Button className="gap-2 rounded-xl font-bold h-11 px-6 bg-slate-900 shadow-sm">
              <History className="h-4 w-4" /> Past Papers
            </Button>
          </Link>
        </div>
      </header>

      <Tabs defaultValue="chapters" className="space-y-8">
        <TabsList className="grid w-full grid-cols-4 md:w-auto bg-slate-100 p-1.5 rounded-2xl">
          <TabsTrigger value="chapters" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Chapters</TabsTrigger>
          <TabsTrigger value="videos" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Videos</TabsTrigger>
          <TabsTrigger value="questions" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Questions</TabsTrigger>
          <TabsTrigger value="quizzes" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Quizzes</TabsTrigger>
        </TabsList>

        <TabsContent value="chapters" className="grid gap-4">
            {chapters.map((chapter, idx) => (
              <Card key={chapter.id} className="cursor-pointer transition-all hover:translate-x-1 hover:border-indigo-200 hover:shadow-md border-slate-100" onClick={() => navigate(`/chapter/${id}/${chapter.id}`)}>
                <CardContent className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-lg font-black shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-black text-slate-800">{chapter.title}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                           <PlayCircle className="h-3 w-3" /> Video Lesson
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                           <FileText className="h-3 w-3" /> PDF Notes
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {chapter.progress === 'completed' && <div className="bg-emerald-100 p-1.5 rounded-full"><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>}
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </TabsContent>

        <TabsContent value="videos" className="grid gap-6 md:grid-cols-2">
            {chapters.filter(c => c.videoUrl).map((chapter) => (
              <Card key={chapter.id} className="overflow-hidden border-slate-100 cursor-pointer group" onClick={() => navigate(`/chapter/${id}/${chapter.id}`)}>
                <div className="aspect-video bg-slate-900 flex items-center justify-center relative">
                  <img 
                    src={`https://img.youtube.com/vi/${chapter.videoUrl.split('v=')[1] || chapter.videoUrl.split('/').pop()}/0.jpg`} 
                    alt={chapter.title}
                    className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white scale-100 group-hover:scale-110 transition-transform">
                      <PlayCircle className="h-8 w-8 fill-current" />
                    </div>
                  </div>
                  <Badge className="absolute bottom-2 right-2 bg-emerald-500 text-white border-0 font-bold uppercase text-[10px]">FREE 1080p</Badge>
                </div>
                <CardContent className="p-4">
                  <h4 className="font-black text-slate-800">{chapter.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-widest">Lesson Video • 15:00 Mins</p>
                </CardContent>
              </Card>
            ))}
            {chapters.filter(c => c.videoUrl).length === 0 && (
              <div className="col-span-full py-10 text-center">
                <Video className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                <p className="text-slate-500 font-bold">No videos available for this subject yet.</p>
              </div>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ChapterView() {
  const { subjectId, chapterId } = useParams();
  const [chapter, setChapter] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [playbackRate, setPlaybackRate] = React.useState(1);
  const playerRef = React.useRef<ReactPlayer>(null);

  React.useEffect(() => {
    async function fetchChapter() {
      const docRef = doc(db, 'subjects', subjectId!, 'chapters', chapterId!);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        setChapter(snapshot.data());
      }
      setLoading(false);
    }
    fetchChapter();
  }, [subjectId, chapterId]);

  const jumpTo = (seconds: number) => {
    playerRef.current?.seekTo(seconds, 'seconds');
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  if (!chapter) return <div className="container mx-auto px-4 py-8">Chapter not found.</div>;

  return (
    <div className="container mx-auto flex flex-col gap-8 px-4 py-8 lg:flex-row">
      <div className="flex-1 space-y-8">
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground font-bold uppercase tracking-wider">
          <Link to="/" className="hover:text-primary">Dashboard</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to={`/subject/${subjectId}`} className="hover:text-primary capitalize">{subjectId}</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-black text-foreground">{chapter.title}</span>
        </div>

        <header>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-emerald-500 text-white border-0 font-bold uppercase text-[10px]">Free Lesson</Badge>
            <Badge variant="outline" className="text-indigo-600 border-indigo-200 font-bold uppercase text-[10px]">SEE 2081</Badge>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <h1 className="text-3xl font-black text-slate-900">{chapter.title}</h1>
             <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl shrink-0">
                {[1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setPlaybackRate(rate)}
                    className={`px-3 py-1 text-xs font-black rounded-lg transition-all ${playbackRate === rate ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    {rate}x
                  </button>
                ))}
             </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            {chapter.pdfUrl && (
              <Button variant="outline" className="gap-2 rounded-xl font-bold border-slate-200 h-11 px-6" onClick={() => window.open(chapter.pdfUrl, '_blank')}>
                <FileText className="h-4 w-4" /> Download Notes
              </Button>
            )}
            <Button variant="outline" className="gap-2 rounded-xl font-bold border-slate-200 h-11 px-6">
               <Bookmark className="h-4 w-4" /> Bookmark Session
            </Button>
          </div>
        </header>

        {chapter.videoUrl && (
          <div className="space-y-6">
            <Card className="overflow-hidden border-0 shadow-2xl rounded-[2.5rem] bg-slate-900 ring-1 ring-white/10">
              <div className="aspect-video w-full">
                <ReactPlayer
                  ref={playerRef}
                  url={chapter.videoUrl}
                  width="100%"
                  height="100%"
                  controls
                  playbackRate={playbackRate}
                  config={{
                    youtube: { playerVars: { showinfo: 1 } }
                  }}
                />
              </div>
              <div className="p-5 flex items-center justify-between text-white bg-slate-900/90 backdrop-blur-xl border-t border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                      <PlayCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="block text-xs font-black text-indigo-300 uppercase tracking-[0.2em] mb-0.5">Now Playing</span>
                      <span className="text-sm font-black whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px] md:max-w-none">{chapter.title}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                   <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-black text-[10px]">1080P</Badge>
                   <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[10px]">PRO VIDEO</Badge>
                </div>
              </div>
            </Card>

            {chapter.timestamps && chapter.timestamps.length > 0 && (
              <Card className="border-slate-100 rounded-[2rem] overflow-hidden bg-white">
                <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600">
                    <History className="h-4 w-4" />
                  </div>
                  <h3 className="font-black text-sm uppercase tracking-widest text-slate-800">Lesson Timestamps</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-4">
                  {chapter.timestamps.map((ts: any, i: number) => (
                    <button
                      key={i}
                      onClick={() => jumpTo(ts.time)}
                      className="group flex flex-col items-start p-3 rounded-2xl bg-slate-50 border border-slate-100 transition-all hover:border-indigo-600 hover:bg-white text-left"
                    >
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1 group-hover:scale-95 transition-transform origin-left">
                        {Math.floor(ts.time / 60)}:{(ts.time % 60).toString().padStart(2, '0')}
                      </span>
                      <span className="text-xs font-bold text-slate-700 line-clamp-1">{ts.label}</span>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        <Card className="overflow-hidden">
          <CardContent className="prose prose-slate max-w-none p-6 pt-10 dark:prose-invert">
            <div className="markdown-body">
              <Markdown>{chapter.content}</Markdown>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="w-full space-y-6 lg:w-80">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Quiz</CardTitle>
            <CardDescription>Test your chapter knowledge</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">Ready to test what you've learned?</p>
            <Button className="w-full">Start Quiz</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Assistant</CardTitle>
            <CardDescription>Ask about this chapter</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs">
              <BrainCircuit className="h-3 w-3 text-primary" />
              <span>How do I draw a Venn diagram for 3 sets?</span>
            </div>
            <Input placeholder="Type your question..." />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AiTutorView() {
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<{role: 'user' | 'ai', content: string}[]>([
    { role: 'ai', content: "Namaste! I am your Pravat AI Tutor. How can I help you with your SEE preparation today?" }
  ]);
  const [isTyping, setIsTyping] = React.useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    // Call service (import from @/services/aiTutor)
    const { askAiTutor } = await import('./services/aiTutor');
    const response = await askAiTutor(userMsg);
    
    setMessages(prev => [...prev, { role: 'ai', content: response }]);
    setIsTyping(false);
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Card className="flex h-[75vh] flex-col border-slate-100 shadow-xl rounded-[2rem] overflow-hidden">
        <CardHeader className="border-b bg-indigo-600 text-white p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/20 p-3 text-white backdrop-blur-md">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl font-black">AI Study Companion</CardTitle>
              <CardDescription className="text-indigo-100 font-bold uppercase tracking-wider text-[10px]">Pravat Student Assistant</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0 bg-slate-50/50">
          <ScrollArea className="h-full p-6">
            <div className="space-y-6">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex items-start gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${m.role === 'ai' ? 'bg-indigo-500 text-white text-lg' : 'bg-white border border-slate-200'}`}>
                      {m.role === 'ai' ? '🤖' : '👤'}
                    </div>
                    <div className={`rounded-2xl px-5 py-4 text-sm shadow-sm font-medium leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-slate-900 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                    }`}>
                      <div className="markdown-body">
                        <Markdown>{m.content}</Markdown>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-indigo-500 flex items-center justify-center text-white text-lg shadow-sm font-bold animate-pulse">🤖</div>
                    <div className="rounded-2xl rounded-tl-none bg-white border border-slate-100 px-5 py-4 text-sm font-medium text-slate-400 italic">
                      Tutor is thinking...
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-5 bg-white">
          <form className="flex w-full gap-3" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
            <Input 
              placeholder="Ask anything (e.g., 'Explain Force in Nepali')" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 h-14 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white transition-all font-bold text-slate-700 px-5"
            />
            <Button type="submit" disabled={isTyping} className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black shadow-lg shadow-indigo-100 uppercase tracking-widest text-xs">
               ASK
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}

function AdminView() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <div className="container mx-auto p-8">Unauthorized access.</div>;

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>
      <Tabs defaultValue="subjects">
        <TabsList>
          <TabsTrigger value="subjects">Subjects</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="content">Content Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="subjects" className="pt-6">
          <Card>
            <CardHeader><CardTitle>Manage Subjects</CardTitle></CardHeader>
            <CardContent>
              <p>Subject management interface would go here. For now, subjects are seeded automatically.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SeePrepView() {
  const modelPapers = [
    { title: 'Mathematics Model Paper 2080', subject: 'Math', year: 2080 },
    { title: 'Science Model Paper 2080', subject: 'Science', year: 2080 },
    { title: 'English Model Paper 2080', subject: 'English', year: 2080 },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">SEE Examination Preparation</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modelPapers.map((paper, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="text-lg">{paper.title}</CardTitle>
              <CardDescription>{paper.subject} • Year {paper.year}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <FileText className="h-4 w-4" /> 75 Full Marks
                <History className="h-4 w-4 ml-2" /> 3 Hours
              </div>
              <Button className="w-full">Download PDF</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, login } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4">
        <GraduationCap className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-2xl font-bold">Please login to access materials</h2>
        <Button onClick={login}>Login with Google</Button>
      </div>
    );
  }
  
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/subject/:id" element={<PrivateRoute><SubjectDetail /></PrivateRoute>} />
              <Route path="/chapter/:subjectId/:chapterId" element={<PrivateRoute><ChapterView /></PrivateRoute>} />
              <Route path="/ai-tutor" element={<PrivateRoute><AiTutorView /></PrivateRoute>} />
              <Route path="/see-prep" element={<PrivateRoute><SeePrepView /></PrivateRoute>} />
              <Route path="/admin" element={<PrivateRoute><AdminView /></PrivateRoute>} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}
