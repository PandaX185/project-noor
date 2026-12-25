import type { Lang, Text } from './curriculum';

export interface PathMilestone {
  district: string;
  slug: string;
}

export interface LearningPath {
  id: string;
  title: Text;
  subtitle: Text;
  audience: Text;
  /** What Nour says about this path when you open its details. */
  nour: Text;
  milestones: PathMilestone[];
}

export interface CapstoneProject {
  id: string;
  title: Text;
  summary: Text;
  districts: string[];
  requirements: Record<Lang, string[]>;
  extensions: Record<Lang, string[]>;
}

const M = (district: string, slug: string): PathMilestone => ({ district, slug });

export const learningPaths: LearningPath[] = [
  {
    id: 'zero-to-junior',
    title: { en: 'Zero to Junior-Ready', ar: 'من الصفر لحد أول شغلانة' },
    subtitle: {
      en: 'A practical route from how computers think to writing code, querying databases, and shipping over HTTP.',
      ar: 'طريق عملي من أول إزاي الكمبيوتر بيفكر لحد كتابة الكود وقواعد البيانات والـ HTTP.',
    },
    audience: { en: '18 lessons · Beginners & career switchers', ar: '١٨ درس · للمبتدئين واللي بيغيّروا مجالهم' },
    nour: { en: 'This is my favourite route for a first job: start with how the machine thinks, write your first real programs, add a little maths for the clever bits, then meet databases and the web. Take it slowly, one lesson at a time — I will be right beside you.', ar: 'ده مساري المفضل لأول شغلانة: ابدأ بإزاي الماكينة بتفكر، اكتب أول برامج حقيقية ليك، زوّد شوية رياضيات للحتت الذكية، وبعدين قابل قواعد البيانات والويب. خد وقتك، درس درس — وأنا جنبك على طول.' },
    milestones: [
      M('machine', 'why-binary'),
      M('machine', 'cpu-cycle'),
      M('programming', 'programs'),
      M('programming', 'variables'),
      M('programming', 'conditions'),
      M('programming', 'loops'),
      M('math', 'exponents-and-logs'),
      M('programming', 'functions'),
      M('programming', 'collections'),
      M('math', 'modular-arithmetic'),
      M('programming', 'errors'),
      M('programming', 'testing'),
      M('dsa', 'big-o'),
      M('dsa', 'arrays'),
      M('dsa', 'hash-tables'),
      M('databases', 'sql-queries'),
      M('networking', 'http'),
      M('networking', 'one-tap'),
    ],
  },
  {
    id: 'cs-exam-companion',
    title: { en: 'CS Exam Companion', ar: 'رفيق امتحانات علوم الحاسب' },
    subtitle: {
      en: 'The core university CS topics in one focused sequence: architecture, algorithms, OS, databases, and networks.',
      ar: 'أهم مواد علوم الحاسب في الجامعة بالترتيب: معمارية، خوارزميات، نظم تشغيل، قواعد بيانات، وشبكات.',
    },
    audience: { en: '21 lessons · CS students & interview prep', ar: '٢١ درس · لطلبة حاسبات وتحضير الإنترفيو' },
    nour: { en: 'Exam week? This is the focused route: the ideas examiners love, in the order that makes them stick. Do the guided builds, then the quiz — and when a topic feels shaky, check the lesson that comes before it.', ar: 'أسبوع الامتحانات؟ ده المسار المركّز: الأفكار اللي الممتحنين بيحبوها، بالترتيب اللي بيخليها تثبت. اعمل الـ guided builds وبعدين الـ quiz — ولو موضوع حسّيته مهزوز، ارجع للدرس اللي قبله.' },
    milestones: [
      M('machine', 'adders'),
      M('machine', 'caches'),
      M('programming', 'recursion'),
      M('programming', 'stack-heap'),
      M('math', 'exponents-and-logs'),
      M('math', 'sets-and-logic'),
      M('math', 'counting'),
      M('math', 'probability'),
      M('math', 'induction'),
      M('dsa', 'big-o'),
      M('dsa', 'trees'),
      M('dsa', 'graph-search'),
      M('dsa', 'fast-sorts'),
      M('dsa', 'dp-intro'),
      M('os', 'processes'),
      M('os', 'deadlock'),
      M('os', 'paging'),
      M('databases', 'normalization'),
      M('databases', 'transactions'),
      M('networking', 'ip'),
      M('networking', 'tcp'),
    ],
  },
  {
    id: 'systems-backend',
    title: { en: 'Systems & Backend Track', ar: 'مسار الـ Systems والـ Backend' },
    subtitle: {
      en: 'How real servers stay fast, safe, and consistent under load—from memory and locks to B-trees and CDNs.',
      ar: 'إزاي السيرفرات الحقيقية بتفضل سريعة وآمنة ومتماسكة تحت الضغط—من الذاكرة والـ Locks لحد الـ B-trees والـ CDN.',
    },
    audience: { en: '16 lessons · Backend & systems builders', ar: '١٦ درس · لمطوري الـ Backend والـ Systems' },
    nour: { en: 'This one is for building things that survive real traffic. We go underneath — interrupts, threads, locks, B-trees — and come back up through indexes and CDNs. It is the engineer route.', ar: 'المسار ده عشان تبني حاجات تتحمّل ضغط حقيقي. هننزل لتحت — المقاطعات والخيوط والأقفال و B-trees — ونطلع تاني من الـ indexes والـ CDN. ده مسار المهندسين.' },
    milestones: [
      M('machine', 'io-interrupts'),
      M('os', 'system-calls'),
      M('os', 'threads'),
      M('os', 'races'),
      M('os', 'allocation'),
      M('os', 'file-systems'),
      M('databases', 'storage-engine'),
      M('databases', 'indexes'),
      M('databases', 'isolation'),
      M('databases', 'recovery'),
      M('databases', 'replication'),
      M('databases', 'cap'),
      M('networking', 'sockets'),
      M('networking', 'congestion'),
      M('networking', 'tls'),
      M('networking', 'cdn'),
    ],
  },
];

export const capstones: CapstoneProject[] = [
  {
    id: 'mini-kv-store',
    title: { en: 'Build a Mini Key-Value Store', ar: 'ابني Mini Key-Value Store' },
    summary: {
      en: 'Create an append-only key-value database on disk with an in-memory hash index and crash recovery.',
      ar: 'اعمل قاعدة بيانات Key-Value بتكتب على الديسك بنظام Append-Only مع فهرس في الذاكرة واسترجاع بعد الأعطال.',
    },
    districts: ['programming', 'math', 'dsa', 'os', 'databases'],
    requirements: {
      en: [
        'Support SET, GET, and DELETE commands over a CLI or simple TCP socket.',
        'Append every write to a log file on disk instead of overwriting in place.',
        'Keep an in-memory hash table mapping each key to its latest byte offset in the log.',
        'Rebuild the in-memory index by replaying the log file on startup.',
      ],
      ar: [
        'ادعم أوامر SET و GET و DELETE من الـ CLI أو عبر TCP socket بسيط.',
        'اكتب كل عملية تعديل في آخر ملف الـ Log على الديسك بدل ما تمسح وتكتب فوق القديم.',
        'احتفظ بـ Hash Table في الذاكرة بيربط كل Key بمكانه (byte offset) في الملف.',
        'لمّا البرنامج يفتح من جديد، اقرأ ملف الـ Log وارجع ابني الفهرس في الذاكرة.',
      ],
    },
    extensions: {
      en: [
        'Add log compaction to drop overwritten keys and shrink disk usage.',
        'Add a CRC checksum per record to detect partial writes after a crash.',
      ],
      ar: [
        'ضيف عملية Compaction عشان تمسح القيم القديمة وتصغّر حجم الملف.',
        'ضيف Checksum لكل سجل عشان تكتشف الكتابة الناقصة لو الكهرباء قطعت.',
      ],
    },
  },
  {
    id: 'packet-dns-inspector',
    title: { en: 'Build a Packet & DNS Inspector', ar: 'ابني أداة فحص Packets و DNS' },
    summary: {
      en: 'Parse raw binary network frames and construct a real DNS query over UDP to resolve domain names.',
      ar: 'اقرأ الـ Bytes الخام بتاعة الشبكة وابعت طلب DNS حقيقي على UDP عشان تجيب عنوان الـ IP لأي دومين.',
    },
    districts: ['machine', 'programming', 'networking'],
    requirements: {
      en: [
        'Unpack binary headers using bitwise masks and shifts (big-endian byte order).',
        'Build a valid DNS query packet with header flags, question count, and encoded domain labels.',
        'Send the packet over a UDP socket to a public resolver (e.g. 1.1.1.1:53) and parse the response.',
        'Handle DNS name compression pointers when decoding the answer section.',
      ],
      ar: [
        'فكّ الـ Headers الثنائية باستخدام الـ Bitwise masks والـ shifts بترتيب Big-endian.',
        'كوّن Packet لطلب DNS سليم بالـ Flags وعدد الأسئلة واسم الدومين متقسّم Labels.',
        'ابعت الطلب على UDP socket لـ DNS resolver (زي 1.1.1.1:53) واقرأ الرد.',
        'اتعامل مع مؤشرات ضغط الأسماء (DNS compression pointers) وانت بتفك الرد.',
      ],
    },
    extensions: {
      en: [
        'Cache resolved records in memory respecting their TTL.',
        'Follow CNAME and NS referrals iteratively starting from a root server.',
      ],
      ar: [
        'خزّن النتائج في Cache في الذاكرة واحترم مدة الـ TTL بتاعتها.',
        'امشي ورا الـ CNAME والـ NS خطوة بخطوة من أول الـ Root server.',
      ],
    },
  },
  {
    id: 'graph-route-finder',
    title: { en: 'Build a Graph Route Finder', ar: 'ابني محرك حساب أقصر طريق' },
    summary: {
      en: 'Model a city transit map as a weighted graph and compute fastest routes with BFS and Dijkstra.',
      ar: 'مثّل خريطة مواصلات كـ Weighted Graph واحسب أسرع طريق باستخدام BFS و Dijkstra.',
    },
    districts: ['programming', 'dsa', 'networking'],
    requirements: {
      en: [
        'Load stations and weighted edges (travel time) from a JSON or CSV file into an adjacency list.',
        'Implement BFS for fewest-stops routes and Dijkstra with a min-heap for fastest-time routes.',
        'Reconstruct and print the full step-by-step path and total cost.',
        'Write unit tests covering disconnected nodes, cycles, and equal-cost paths.',
      ],
      ar: [
        'اقرأ المحطات والوصلات بأوزانها (الوقت) من ملف JSON أو CSV وحطها في Adjacency List.',
        'نفّذ BFS عشان تجيب أقل عدد محطات، و Dijkstra بـ Min-Heap عشان تجيب أسرع وقت.',
        'ارجع اطبع الطريق كامل خطوة بخطوة مع التكلفة الإجمالية.',
        'اكتب Unit tests تغطي المحطات المنفصلة والـ Cycles والطرق المتساوية في التكلفة.',
      ],
    },
    extensions: {
      en: [
        'Add transfer penalties when switching between transit lines.',
        'Expose the route finder as a tiny HTTP JSON endpoint.',
      ],
      ar: [
        'ضيف وقت انتظار إضافي لو الراكب هيبدّل بين خطين مختلفين.',
        'اعمل API بسيط بالـ HTTP بيرجع النتيجة JSON.',
      ],
    },
  },
  {
    id: 'mini-http-task-server',
    title: { en: 'Build a Concurrent HTTP Task Server', ar: 'ابني سيرفر مهام HTTP متزامن' },
    summary: {
      en: 'Serve an HTTP API from raw TCP sockets, coordinate worker threads safely, and persist tasks in SQLite.',
      ar: 'شغّل HTTP API من الصفر على TCP sockets، ونظّم الـ Threads بأمان، واحفظ المهام في SQLite.',
    },
    districts: ['programming', 'os', 'databases', 'networking'],
    requirements: {
      en: [
        'Accept TCP connections and parse HTTP/1.1 request lines, headers, and JSON bodies.',
        'Route GET /tasks and POST /tasks to a thread pool or async event loop.',
        'Protect shared in-memory stats (e.g. request counter) with a lock or atomic operation.',
        'Persist tasks in a relational table using parameterized SQL queries.',
      ],
      ar: [
        'استقبل اتصالات TCP واقرأ سطر الـ HTTP/1.1 والـ Headers والـ JSON body.',
        'وجّه طلبات GET /tasks و POST /tasks على Thread pool أو Event loop.',
        'احمي البيانات المشتركة في الذاكرة (زي عدّاد الطلبات) بـ Lock أو Atomic operation.',
        'احفظ المهام في جدول قاعدة بيانات باستخدام Parameterized SQL queries.',
      ],
    },
    extensions: {
      en: [
        'Add graceful shutdown so in-flight requests finish before the server exits.',
        'Add a simple token-bucket rate limiter per client IP.',
      ],
      ar: [
        'ضيف Graceful shutdown عشان الطلبات الشغالة تخلص قبل ما السيرفر يقفل.',
        'ضيف Rate limiter بسيط لكل IP باستخدام خوارزمية Token bucket.',
      ],
    },
  },
];
