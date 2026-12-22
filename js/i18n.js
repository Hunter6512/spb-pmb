/* หลายภาษา — โหลดเป็นไฟล์แรกของทุกหน้า
   - กุญแจคือข้อความอังกฤษ; ไม่มีคำแปล = แสดงอังกฤษ
   - ข้อความใน HTML แปลอัตโนมัติ; ใน JS ใช้ t('Text {name}', { name })
   - เพิ่มภาษา: เพิ่มใน LANGS แล้วเติมคอลัมน์ท้ายทุกแถวของ STRINGS */
const LANGS = { en: 'English', th: 'ไทย', it: 'Italiano', vi: 'Tiếng Việt', hr: 'Hrvatski', es: 'Español' };

/* [en, th, it, vi, hr, es] */
const STRINGS = [
  // ── ส่วนที่ใช้ทุกหน้า ──
  ['Language', 'ภาษา', 'Lingua', 'Ngôn ngữ', 'Jezik', 'Idioma'],
  ['Main', 'เมนูหลัก', 'Principale', 'Trình đơn chính', 'Glavni izbornik', 'Principal'],
  ['Dashboard', 'หน้าหลัก', 'Bacheca', 'Bảng điều khiển', 'Nadzorna ploča', 'Panel'],
  ['Book a Mass', 'จองมิสซา', 'Prenota una Messa', 'Đặt Thánh lễ', 'Rezerviraj misu', 'Reservar una Misa'],
  ['Administration', 'ผู้ดูแลระบบ', 'Amministrazione', 'Quản trị', 'Administracija', 'Administración'],
  ['Public schedule', 'ตารางสาธารณะ', 'Calendario pubblico', 'Lịch công khai', 'Javni raspored', 'Calendario público'],
  ['Your account', 'บัญชีของฉัน', 'Il tuo account', 'Tài khoản của bạn', 'Vaš račun', 'Tu cuenta'],
  ['Account', 'บัญชี', 'Account', 'Tài khoản', 'Račun', 'Cuenta'],
  ['Log in', 'เข้าสู่ระบบ', 'Accedi', 'Đăng nhập', 'Prijava', 'Iniciar sesión'],
  ['Log out', 'ออกจากระบบ', 'Esci', 'Đăng xuất', 'Odjava', 'Cerrar sesión'],
  ['Log out of your account?', 'ออกจากระบบไหม?', 'Vuoi uscire dal tuo account?', 'Đăng xuất khỏi tài khoản?', 'Odjaviti se s računa?', '¿Cerrar tu sesión?'],
  ['Only administrators can open this page.', 'หน้านี้เปิดได้เฉพาะแอดมิน', 'Solo gli amministratori possono aprire questa pagina.', 'Chỉ quản trị viên mới mở được trang này.', 'Samo administratori mogu otvoriti ovu stranicu.', 'Solo los administradores pueden abrir esta página.'],
  ['A Roblox community portal, not affiliated with the Holy See.', 'เว็บของชุมชน Roblox ไม่มีส่วนเกี่ยวข้องกับสันตะสำนัก', 'Portale di una comunità Roblox, non affiliato alla Santa Sede.', 'Trang của cộng đồng Roblox, không trực thuộc Tòa Thánh.', 'Portal Roblox zajednice, nije povezan sa Svetom Stolicom.', 'Portal de una comunidad de Roblox, no afiliado a la Santa Sede.'],
  ['Show', 'แสดง', 'Mostra', 'Hiện', 'Prikaži', 'Mostrar'],
  ['Hide', 'ซ่อน', 'Nascondi', 'Ẩn', 'Sakrij', 'Ocultar'],
  ['Loading…', 'กำลังโหลด…', 'Caricamento…', 'Đang tải…', 'Učitavanje…', 'Cargando…'],
  ['Saving…', 'กำลังบันทึก…', 'Salvataggio…', 'Đang lưu…', 'Spremanje…', 'Guardando…'],
  ['(optional)', '(ไม่บังคับ)', '(facoltativo)', '(không bắt buộc)', '(neobavezno)', '(opcional)'],
  ['The server could not be reached. Check your connection and try again.', 'ติดต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่', 'Impossibile raggiungere il server. Controlla la connessione e riprova.', 'Không kết nối được máy chủ. Hãy kiểm tra mạng và thử lại.', 'Poslužitelj nije dostupan. Provjerite vezu i pokušajte ponovno.', 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'],

  // ── สถานะ รูปแบบมิสซา ตำแหน่ง (ฐานข้อมูลเก็บเป็นอังกฤษ) ──
  ['Pending', 'รอพิจารณา', 'In attesa', 'Chờ duyệt', 'Na čekanju', 'Pendiente'],
  ['On review', 'กำลังพิจารณา', 'In esame', 'Đang xem xét', 'U razmatranju', 'En revisión'],
  ['Approved', 'อนุมัติแล้ว', 'Approvata', 'Đã duyệt', 'Odobreno', 'Aprobada'],
  ['Rejected', 'ไม่อนุมัติ', 'Rifiutata', 'Đã từ chối', 'Odbijeno', 'Rechazada'],
  ['Mass', 'มิสซา', 'Messa', 'Thánh lễ', 'Misa', 'Misa'],
  ['Ordinary Mass', 'มิสซาธรรมดา', 'Messa ordinaria', 'Thánh lễ thường', 'Obična misa', 'Misa ordinaria'],
  ['Pontifical Mass', 'มิสซาโดยพระสังฆราช', 'Messa pontificale', 'Thánh lễ đại triều', 'Pontifikalna misa', 'Misa pontifical'],
  ['Solemn High Mass', 'มิสซาใหญ่อย่างสง่า', 'Messa solenne', 'Thánh lễ trọng thể', 'Svečana misa', 'Misa solemne'],
  ['Requiem Mass', 'มิสซาอุทิศแด่ผู้ล่วงลับ', 'Messa da Requiem', 'Thánh lễ cầu hồn', 'Misa zadušnica', 'Misa de réquiem'],
  ['Priest', 'บาทหลวง', 'Sacerdote', 'Linh mục', 'Svećenik', 'Sacerdote'],
  ['Deacon', 'สังฆานุกร', 'Diacono', 'Phó tế', 'Đakon', 'Diácono'],
  ['Monsignor', 'มองซินญอร์', 'Monsignore', 'Đức ông', 'Monsinjor', 'Monseñor'],
  ['Bishop', 'พระสังฆราช', 'Vescovo', 'Giám mục', 'Biskup', 'Obispo'],
  ['Archbishop', 'พระอัครสังฆราช', 'Arcivescovo', 'Tổng giám mục', 'Nadbiskup', 'Arzobispo'],
  ['Cardinal', 'พระคาร์ดินัล', 'Cardinale', 'Hồng y', 'Kardinal', 'Cardenal'],
  ['Pope', 'พระสันตะปาปา', 'Papa', 'Giáo hoàng', 'Papa', 'Papa'],
  ['Administrator', 'แอดมิน', 'Amministratore', 'Quản trị viên', 'Administrator', 'Administrador'],

  // ── ตารางและปฏิทิน ──
  ['Booking', 'เลขที่จอง', 'Prenotazione', 'Mã đặt', 'Rezervacija', 'Reserva'],
  ['Date and time', 'วันและเวลา', 'Data e ora', 'Ngày giờ', 'Datum i vrijeme', 'Fecha y hora'],
  ['Celebrant', 'ผู้ประกอบพิธี', 'Celebrante', 'Chủ tế', 'Predvoditelj', 'Celebrante'],
  ['Status', 'สถานะ', 'Stato', 'Trạng thái', 'Status', 'Estado'],
  ['Calendar view', 'มุมมองปฏิทิน', 'Vista calendario', 'Kiểu xem lịch', 'Prikaz kalendara', 'Vista del calendario'],
  ['Month', 'เดือน', 'Mese', 'Tháng', 'Mjesec', 'Mes'],
  ['Week', 'สัปดาห์', 'Settimana', 'Tuần', 'Tjedan', 'Semana'],
  ['List', 'รายการ', 'Elenco', 'Danh sách', 'Popis', 'Lista'],
  ['Today', 'วันนี้', 'Oggi', 'Hôm nay', 'Danas', 'Hoy'],
  ['Previous', 'ก่อนหน้า', 'Precedente', 'Trước', 'Prethodno', 'Anterior'],
  ['Next', 'ถัดไป', 'Successivo', 'Sau', 'Sljedeće', 'Siguiente'],
  ['All day', 'ทั้งวัน', 'Tutto il giorno', 'Cả ngày', 'Cijeli dan', 'Todo el día'],
  ['+{n} more', 'อีก {n} รายการ', '+{n} altre', '+{n} nữa', 'još {n}', '+{n} más'],
  ['No Masses in this period.', 'ไม่มีมิสซาในช่วงนี้', 'Nessuna Messa in questo periodo.', 'Không có Thánh lễ nào trong thời gian này.', 'Nema misa u ovom razdoblju.', 'No hay Misas en este periodo.'],

  // ── หน้าแรก ──
  ['Mass schedule and booking', 'ตารางและการจองมิสซา', 'Calendario e prenotazione delle Messe', 'Lịch và đặt Thánh lễ', 'Raspored i rezervacija misa', 'Calendario y reserva de Misas'],
  ['Schedule', 'ตารางมิสซา', 'Calendario', 'Lịch lễ', 'Raspored', 'Calendario'],
  ['Announcements', 'ประกาศ', 'Avvisi', 'Thông báo', 'Obavijesti', 'Avisos'],
  ['Bookings', 'การจอง', 'Prenotazioni', 'Lượt đặt', 'Rezervacije', 'Reservas'],
  ['How booking works', 'ขั้นตอนการจอง', 'Come prenotare', 'Cách đặt lễ', 'Kako rezervirati', 'Cómo reservar'],
  ['Masses at St. Peter\'s Basilica', 'มิสซาที่มหาวิหารนักบุญเปโตร', 'Le Messe nella Basilica di San Pietro', 'Thánh lễ tại Đền thờ Thánh Phêrô', 'Mise u Bazilici svetog Petra', 'Misas en la Basílica de San Pedro'],
  ['The schedule and booking desk for the Basilica\'s clergy. See what is being celebrated, and reserve the altar for your own Mass.', 'ตารางและที่จองมิสซาสำหรับพระสงฆ์ของมหาวิหาร ดูว่ามีมิสซาใดบ้าง และจองพระแท่นสำหรับมิสซาของคุณ', 'Calendario e prenotazioni per il clero della Basilica. Guarda quali Messe si celebrano e prenota l’altare per la tua.', 'Lịch lễ và nơi đặt lễ dành cho giáo sĩ của Đền thờ. Xem các Thánh lễ sắp cử hành và đặt bàn thờ cho Thánh lễ của bạn.', 'Raspored i rezervacije za kler Bazilike. Pogledajte koje se mise slave i rezervirajte oltar za svoju.', 'Calendario y reservas para el clero de la Basílica. Consulta qué se celebra y reserva el altar para tu Misa.'],
  ['Log in to book a Mass', 'เข้าสู่ระบบเพื่อจองมิสซา', 'Accedi per prenotare una Messa', 'Đăng nhập để đặt Thánh lễ', 'Prijavite se za rezervaciju mise', 'Inicia sesión para reservar una Misa'],
  ['Request an account', 'ขอเปิดบัญชี', 'Richiedi un account', 'Yêu cầu tài khoản', 'Zatraži račun', 'Solicitar una cuenta'],
  ['Next Mass', 'มิสซาครั้งถัดไป', 'Prossima Messa', 'Thánh lễ kế tiếp', 'Sljedeća misa', 'Próxima Misa'],
  ['Checking the calendar…', 'กำลังดูปฏิทิน…', 'Controllo del calendario…', 'Đang xem lịch…', 'Provjera kalendara…', 'Consultando el calendario…'],
  ['Every booked Mass, coloured by where it stands in review.', 'มิสซาทั้งหมดที่จองไว้ แยกสีตามสถานะการพิจารณา', 'Tutte le Messe prenotate, colorate in base allo stato della richiesta.', 'Mọi Thánh lễ đã đặt, tô màu theo trạng thái xét duyệt.', 'Sve rezervirane mise, obojene prema statusu.', 'Todas las Misas reservadas, con un color según su estado.'],
  ['At a glance', 'ภาพรวม', 'In breve', 'Tóm tắt', 'Ukratko', 'De un vistazo'],
  ['Colours', 'ความหมายของสี', 'Colori', 'Màu sắc', 'Boje', 'Colores'],
  ['Schedule changes and notices from the Basilica administration.', 'การเปลี่ยนแปลงตารางและประกาศจากฝ่ายดูแลมหาวิหาร', 'Variazioni di orario e avvisi dall’amministrazione della Basilica.', 'Thay đổi lịch và thông báo từ ban quản trị Đền thờ.', 'Promjene rasporeda i obavijesti uprave Bazilike.', 'Cambios de horario y avisos de la administración de la Basílica.'],
  ['Loading announcements…', 'กำลังโหลดประกาศ…', 'Caricamento avvisi…', 'Đang tải thông báo…', 'Učitavanje obavijesti…', 'Cargando avisos…'],
  ['Booking records', 'บันทึกการจอง', 'Registro delle prenotazioni', 'Danh sách đặt lễ', 'Popis rezervacija', 'Registro de reservas'],
  ['All bookings are public. Notes and admin comments stay private to the celebrant.', 'การจองทั้งหมดเปิดเผยต่อสาธารณะ ส่วนหมายเหตุและข้อความจากแอดมินเห็นเฉพาะผู้จองและแอดมิน', 'Tutte le prenotazioni sono pubbliche. Note e commenti degli amministratori restano riservati al celebrante.', 'Mọi lượt đặt đều công khai. Ghi chú và ý kiến của quản trị viên chỉ chủ tế xem được.', 'Sve su rezervacije javne. Napomene i komentari administratora vidljivi su samo predvoditelju.', 'Todas las reservas son públicas. Las notas y los comentarios de los administradores solo los ve el celebrante.'],
  ['Loading records…', 'กำลังโหลดรายการ…', 'Caricamento prenotazioni…', 'Đang tải danh sách…', 'Učitavanje popisa…', 'Cargando registros…'],
  ['Register with your Roblox username. An administrator reviews every request.', 'สมัครด้วยชื่อผู้ใช้ Roblox แอดมินจะตรวจทุกคำขอ', 'Registrati con il tuo nome utente Roblox. Un amministratore esamina ogni richiesta.', 'Đăng ký bằng tên người dùng Roblox. Quản trị viên xem xét mọi yêu cầu.', 'Registrirajte se svojim Roblox korisničkim imenom. Administrator pregledava svaki zahtjev.', 'Regístrate con tu usuario de Roblox. Un administrador revisa cada solicitud.'],
  ['Choose the date, the form of the Mass and the ministers you need at the altar.', 'เลือกวัน รูปแบบมิสซา และผู้ช่วยพิธีที่ต้องการ', 'Scegli la data, la forma della Messa e i ministri che ti servono all’altare.', 'Chọn ngày, hình thức Thánh lễ và những người giúp lễ bạn cần.', 'Odaberite datum, oblik mise i poslužitelje koje trebate za oltarom.', 'Elige la fecha, la forma de la Misa y los ministros que necesitas en el altar.'],
  ['Wait for review', 'รอการพิจารณา', 'Attendi l’esame', 'Chờ xét duyệt', 'Pričekajte odluku', 'Espera la revisión'],
  ['Your booking shows as pending on your dashboard until an administrator decides.', 'การจองจะขึ้นว่ารอพิจารณาในหน้าหลักของคุณจนกว่าแอดมินจะตัดสิน', 'La prenotazione risulta in attesa nella tua bacheca finché un amministratore non decide.', 'Lượt đặt hiển thị là chờ duyệt trên bảng điều khiển cho đến khi quản trị viên quyết định.', 'Rezervacija je na vašoj nadzornoj ploči na čekanju dok administrator ne odluči.', 'Tu reserva aparece como pendiente en tu panel hasta que un administrador decida.'],
  ['Celebrate', 'ประกอบพิธี', 'Celebra', 'Cử hành', 'Slavite misu', 'Celebra'],
  ['Approved Masses appear on the public schedule for the whole community.', 'มิสซาที่อนุมัติแล้วจะขึ้นในตารางสาธารณะให้ทุกคนเห็น', 'Le Messe approvate compaiono nel calendario pubblico per tutta la comunità.', 'Thánh lễ đã duyệt xuất hiện trên lịch công khai cho cả cộng đồng.', 'Odobrene mise prikazuju se u javnom rasporedu za cijelu zajednicu.', 'Las Misas aprobadas aparecen en el calendario público para toda la comunidad.'],
  ['No approved Mass is on the calendar yet.', 'ยังไม่มีมิสซาที่อนุมัติแล้วในปฏิทิน', 'Non c’è ancora nessuna Messa approvata in calendario.', 'Chưa có Thánh lễ nào được duyệt trên lịch.', 'U kalendaru još nema odobrene mise.', 'Aún no hay ninguna Misa aprobada en el calendario.'],
  ['Book the next one', 'จองมิสซาครั้งถัดไป', 'Prenota la prossima', 'Đặt Thánh lễ kế tiếp', 'Rezerviraj sljedeću', 'Reserva la próxima'],
  ['Celebrated by {name}', 'ประกอบพิธีโดย {name}', 'Celebra: {name}', 'Chủ tế: {name}', 'Predvodi: {name}', 'Celebra: {name}'],
  ['Approved Masses: {a}. Awaiting review: {w}. Celebrants: {c}.', 'มิสซาที่อนุมัติแล้ว {a} รอพิจารณา {w} ผู้ประกอบพิธี {c} คน', 'Messe approvate: {a}. In attesa di esame: {w}. Celebranti: {c}.', 'Thánh lễ đã duyệt: {a}. Đang chờ xét: {w}. Chủ tế: {c}.', 'Odobrene mise: {a}. Čeka odluku: {w}. Predvoditelji: {c}.', 'Misas aprobadas: {a}. En espera de revisión: {w}. Celebrantes: {c}.'],
  ['No Masses have been booked yet.', 'ยังไม่มีการจองมิสซา', 'Non è stata ancora prenotata nessuna Messa.', 'Chưa có Thánh lễ nào được đặt.', 'Još nema rezerviranih misa.', 'Aún no se ha reservado ninguna Misa.'],
  ['The schedule could not be loaded. Refresh the page to try again.', 'โหลดตารางไม่ได้ รีเฟรชหน้าแล้วลองใหม่', 'Impossibile caricare il calendario. Ricarica la pagina per riprovare.', 'Không tải được lịch. Hãy tải lại trang để thử lại.', 'Raspored se nije mogao učitati. Osvježite stranicu i pokušajte ponovno.', 'No se pudo cargar el calendario. Recarga la página para intentarlo de nuevo.'],
  ['Bookings could not be loaded. Refresh the page to try again.', 'โหลดการจองไม่ได้ รีเฟรชหน้าแล้วลองใหม่', 'Impossibile caricare le prenotazioni. Ricarica la pagina per riprovare.', 'Không tải được danh sách đặt lễ. Hãy tải lại trang để thử lại.', 'Rezervacije se nisu mogle učitati. Osvježite stranicu i pokušajte ponovno.', 'No se pudieron cargar las reservas. Recarga la página para intentarlo de nuevo.'],
  ['No announcements right now.', 'ตอนนี้ไม่มีประกาศ', 'Nessun avviso al momento.', 'Hiện không có thông báo.', 'Trenutačno nema obavijesti.', 'No hay avisos por ahora.'],
  ['Untitled', 'ไม่มีหัวข้อ', 'Senza titolo', 'Không có tiêu đề', 'Bez naslova', 'Sin título'],
  ['Announcements could not be loaded. Refresh the page to try again.', 'โหลดประกาศไม่ได้ รีเฟรชหน้าแล้วลองใหม่', 'Impossibile caricare gli avvisi. Ricarica la pagina per riprovare.', 'Không tải được thông báo. Hãy tải lại trang để thử lại.', 'Obavijesti se nisu mogle učitati. Osvježite stranicu i pokušajte ponovno.', 'No se pudieron cargar los avisos. Recarga la página para intentarlo de nuevo.'],
  ['Notice', 'ประกาศ', 'Avviso', 'Thông báo', 'Obavijest', 'Aviso'],
  ['Schedule change', 'เปลี่ยนตาราง', 'Cambio di orario', 'Đổi lịch', 'Promjena rasporeda', 'Cambio de horario'],
  ['Feast', 'วันฉลอง', 'Festa', 'Lễ kính', 'Blagdan', 'Fiesta'],
  ['Urgent', 'ด่วน', 'Urgente', 'Khẩn', 'Hitno', 'Urgente'],

  // ── หน้าหลักของผู้จอง ──
  ['Welcome,', 'ยินดีต้อนรับ', 'Benvenuto,', 'Chào mừng,', 'Dobro došli,', 'Te damos la bienvenida,'],
  ['Father', 'คุณพ่อ', 'Padre', 'Cha', 'oče', 'Padre'],
  ['Your bookings, the latest notices and the Basilica\'s calendar.', 'การจองของคุณ ประกาศล่าสุด และปฏิทินของมหาวิหาร', 'Le tue prenotazioni, gli ultimi avvisi e il calendario della Basilica.', 'Lượt đặt của bạn, thông báo mới nhất và lịch của Đền thờ.', 'Vaše rezervacije, najnovije obavijesti i kalendar Bazilike.', 'Tus reservas, los últimos avisos y el calendario de la Basílica.'],
  ['My bookings', 'การจองของฉัน', 'Le mie prenotazioni', 'Lượt đặt của tôi', 'Moje rezervacije', 'Mis reservas'],
  ['Note from admin', 'ข้อความจากแอดมิน', 'Nota dell’amministratore', 'Ghi chú của quản trị viên', 'Napomena administratora', 'Nota del administrador'],
  ['Document', 'เอกสาร', 'Documento', 'Văn bản', 'Dokument', 'Documento'],
  ['Loading your bookings…', 'กำลังโหลดการจองของคุณ…', 'Caricamento delle tue prenotazioni…', 'Đang tải lượt đặt của bạn…', 'Učitavanje vaših rezervacija…', 'Cargando tus reservas…'],
  ['Approved Masses', 'มิสซาที่อนุมัติแล้ว', 'Messe approvate', 'Thánh lễ đã duyệt', 'Odobrene mise', 'Misas aprobadas'],
  ['You have no bookings yet.', 'คุณยังไม่มีการจอง', 'Non hai ancora prenotazioni.', 'Bạn chưa đặt Thánh lễ nào.', 'Još nemate rezervacija.', 'Aún no tienes reservas.'],
  ['Book your first Mass', 'จองมิสซาแรกของคุณ', 'Prenota la tua prima Messa', 'Đặt Thánh lễ đầu tiên', 'Rezervirajte svoju prvu misu', 'Reserva tu primera Misa'],
  ['Open the document for {id}', 'เปิดเอกสารของ {id}', 'Apri il documento di {id}', 'Mở văn bản của {id}', 'Otvori dokument za {id}', 'Abrir el documento de {id}'],

  // ── จองมิสซา ──
  ['Booking your Mass…', 'กำลังจองมิสซา…', 'Prenotazione in corso…', 'Đang đặt Thánh lễ…', 'Rezerviranje mise…', 'Reservando tu Misa…'],
  ['Your request goes to the administrators. You will see their decision on your dashboard.', 'คำขอจะส่งถึงแอดมิน และคุณจะเห็นผลการพิจารณาในหน้าหลัก', 'La richiesta va agli amministratori. Vedrai la loro decisione nella tua bacheca.', 'Yêu cầu được gửi đến quản trị viên. Bạn sẽ thấy quyết định trên bảng điều khiển.', 'Zahtjev ide administratorima. Odluku ćete vidjeti na nadzornoj ploči.', 'Tu solicitud llega a los administradores. Verás su decisión en tu panel.'],
  ['Details', 'รายละเอียด', 'Dettagli', 'Chi tiết', 'Pojedinosti', 'Detalles'],
  ['Form of the Mass', 'รูปแบบมิสซา', 'Forma della Messa', 'Hình thức Thánh lễ', 'Oblik mise', 'Forma de la Misa'],
  ['In your local time.', 'ตามเวลาท้องถิ่นของคุณ', 'Nel tuo fuso orario.', 'Theo giờ địa phương của bạn.', 'Prema vašem lokalnom vremenu.', 'En tu hora local.'],
  ['Organization', 'หน่วยงาน', 'Organizzazione', 'Tổ chức', 'Organizacija', 'Organización'],
  ['Ministers at the altar', 'ผู้ช่วยพิธีที่พระแท่น', 'Ministri all’altare', 'Người giúp lễ tại bàn thờ', 'Poslužitelji za oltarom', 'Ministros en el altar'],
  ['Cross bearer', 'ผู้ถือไม้กางเขน', 'Crocifero', 'Người cầm thánh giá', 'Križonoša', 'Crucífero'],
  ['Cross bearers', 'ผู้ถือไม้กางเขน', 'Crociferi', 'Người cầm thánh giá', 'Križonoše', 'Crucíferos'],
  ['Masters of ceremonies', 'ผู้กำกับพิธี', 'Cerimonieri', 'Trưởng nghi', 'Ceremonijari', 'Maestros de ceremonias'],
  ['Thurifers', 'ผู้ถือกำยาน', 'Turiferari', 'Người cầm bình hương', 'Kadioničari', 'Turiferarios'],
  ['Candle bearers', 'ผู้ถือเทียน', 'Ceroferari', 'Người cầm nến', 'Svjećonoše', 'Ceroferarios'],
  ['Altar servers', 'ผู้ช่วยมิสซา', 'Ministranti', 'Lễ sinh', 'Ministranti', 'Monaguillos'],
  ['Deacons', 'สังฆานุกร', 'Diaconi', 'Phó tế', 'Đakoni', 'Diáconos'],
  ['Notes for the administrators', 'หมายเหตุถึงแอดมิน', 'Note per gli amministratori', 'Ghi chú cho quản trị viên', 'Napomene za administratore', 'Notas para los administradores'],
  ['Special intentions, music, anything the sacristy should know', 'ความตั้งใจพิเศษ ดนตรี หรือสิ่งที่ห้องศักดิ์สิทธิ์ภัณฑ์ควรรู้', 'Intenzioni particolari, musica, tutto ciò che la sacrestia deve sapere', 'Ý lễ đặc biệt, thánh nhạc, những điều phòng thánh cần biết', 'Posebne nakane, glazba, sve što sakristija treba znati', 'Intenciones especiales, música, lo que la sacristía deba saber'],
  ['Photo', 'รูปภาพ', 'Foto', 'Hình ảnh', 'Fotografija', 'Foto'],
  ['Choose a photo', 'เลือกรูป', 'Scegli una foto', 'Chọn hình', 'Odaberi fotografiju', 'Elegir una foto'],
  ['PNG or JPG, up to 5 MB', 'PNG หรือ JPG ไม่เกิน 5 MB', 'PNG o JPG, fino a 5 MB', 'PNG hoặc JPG, tối đa 5 MB', 'PNG ili JPG, do 5 MB', 'PNG o JPG, hasta 5 MB'],
  ['Selected photo', 'รูปที่เลือก', 'Foto scelta', 'Hình đã chọn', 'Odabrana fotografija', 'Foto elegida'],
  ['Remove photo', 'เอารูปออก', 'Rimuovi foto', 'Gỡ hình', 'Ukloni fotografiju', 'Quitar foto'],
  ['Send booking request', 'ส่งคำขอจอง', 'Invia la richiesta', 'Gửi yêu cầu đặt lễ', 'Pošalji zahtjev', 'Enviar solicitud'],
  ['Already approved', 'ที่อนุมัติไปแล้ว', 'Già approvate', 'Đã được duyệt', 'Već odobreno', 'Ya aprobadas'],
  ['Recent requests', 'คำขอล่าสุด', 'Richieste recenti', 'Yêu cầu gần đây', 'Nedavni zahtjevi', 'Solicitudes recientes'],
  ['Choose a PNG or JPG photo.', 'เลือกรูปที่เป็น PNG หรือ JPG', 'Scegli una foto PNG o JPG.', 'Hãy chọn hình PNG hoặc JPG.', 'Odaberite fotografiju PNG ili JPG.', 'Elige una foto PNG o JPG.'],
  ['That photo is larger than 5 MB. Choose a smaller one.', 'รูปใหญ่เกิน 5 MB เลือกรูปที่เล็กลง', 'La foto supera i 5 MB. Scegline una più piccola.', 'Hình lớn hơn 5 MB. Hãy chọn hình nhỏ hơn.', 'Fotografija je veća od 5 MB. Odaberite manju.', 'La foto supera los 5 MB. Elige una más pequeña.'],
  ['Choose the date and time of the Mass.', 'เลือกวันและเวลาของมิสซา', 'Scegli la data e l’ora della Messa.', 'Hãy chọn ngày giờ của Thánh lễ.', 'Odaberite datum i vrijeme mise.', 'Elige la fecha y la hora de la Misa.'],
  ['That date and time is not valid.', 'วันและเวลาไม่ถูกต้อง', 'Data e ora non valide.', 'Ngày giờ không hợp lệ.', 'Datum i vrijeme nisu valjani.', 'La fecha y la hora no son válidas.'],
  ['Booking request sent. Your booking number is {id}. Track it on your dashboard.', 'ส่งคำขอจองแล้ว เลขที่จองคือ {id} ติดตามผลได้ในหน้าหลัก', 'Richiesta inviata. Il numero di prenotazione è {id}. Seguila nella tua bacheca.', 'Đã gửi yêu cầu. Mã đặt của bạn là {id}. Theo dõi trên bảng điều khiển.', 'Zahtjev je poslan. Broj rezervacije je {id}. Pratite ga na nadzornoj ploči.', 'Solicitud enviada. Tu número de reserva es {id}. Síguela en tu panel.'],
  ['The booking was not sent', 'ส่งคำขอจองไม่สำเร็จ', 'La prenotazione non è stata inviata', 'Chưa gửi được yêu cầu', 'Rezervacija nije poslana', 'La reserva no se envió'],

  // ── เอกสาร ──
  ['Booking document', 'เอกสารการจอง', 'Documento di prenotazione', 'Văn bản đặt lễ', 'Dokument rezervacije', 'Documento de reserva'],
  ['To keep a PDF, choose “Save as PDF” as the printer in the print window.', 'หากต้องการไฟล์ PDF ให้เลือกเครื่องพิมพ์เป็น “บันทึกเป็น PDF” ในหน้าต่างพิมพ์', 'Per ottenere un PDF, scegli “Salva come PDF” come stampante nella finestra di stampa.', 'Để lưu PDF, hãy chọn “Lưu dưới dạng PDF” làm máy in trong cửa sổ in.', 'Za PDF u prozoru za ispis kao pisač odaberite „Spremi kao PDF”.', 'Para guardar un PDF, elige «Guardar como PDF» como impresora en la ventana de impresión.'],
  ['Back to dashboard', 'กลับหน้าหลัก', 'Torna alla bacheca', 'Về bảng điều khiển', 'Natrag na nadzornu ploču', 'Volver al panel'],
  ['Back to administration', 'กลับหน้าผู้ดูแลระบบ', 'Torna all’amministrazione', 'Về trang quản trị', 'Natrag na administraciju', 'Volver a administración'],
  ['Print or save as PDF', 'พิมพ์หรือบันทึกเป็น PDF', 'Stampa o salva in PDF', 'In hoặc lưu PDF', 'Ispiši ili spremi kao PDF', 'Imprimir o guardar en PDF'],
  ['Loading the booking…', 'กำลังโหลดการจอง…', 'Caricamento della prenotazione…', 'Đang tải lượt đặt…', 'Učitavanje rezervacije…', 'Cargando la reserva…'],
  ['Priest Mass Booking Portal', 'ระบบจองมิสซาสำหรับพระสงฆ์', 'Portale di prenotazione delle Messe per i sacerdoti', 'Cổng đặt Thánh lễ dành cho linh mục', 'Portal za rezervaciju misa za svećenike', 'Portal de reserva de Misas para sacerdotes'],
  ['Requested', 'วันที่ขอ', 'Richiesta il', 'Ngày yêu cầu', 'Zatraženo', 'Solicitado'],
  ['Notes from the celebrant', 'หมายเหตุจากผู้ประกอบพิธี', 'Note del celebrante', 'Ghi chú của chủ tế', 'Napomene predvoditelja', 'Notas del celebrante'],
  ['Note from the administrators', 'ข้อความจากแอดมิน', 'Nota degli amministratori', 'Ghi chú của ban quản trị', 'Napomena administratora', 'Nota de los administradores'],
  ['Photo sent with the booking', 'รูปที่ส่งมากับการจอง', 'Foto inviata con la prenotazione', 'Hình gửi kèm lượt đặt', 'Fotografija poslana uz rezervaciju', 'Foto enviada con la reserva'],
  ['Document created', 'สร้างเอกสารเมื่อ', 'Documento creato:', 'Văn bản tạo lúc', 'Dokument izrađen:', 'Documento creado:'],
  ['. The current status is always on the portal.', '. ดูสถานะล่าสุดได้ในเว็บเสมอ', '. Lo stato aggiornato è sempre sul portale.', '. Trạng thái mới nhất luôn có trên trang web.', '. Trenutačni status uvijek je na portalu.', '. El estado actual está siempre en el portal.'],
  ['Mass booking request', 'คำขอจองมิสซา', 'Richiesta di prenotazione della Messa', 'Yêu cầu đặt Thánh lễ', 'Zahtjev za rezervaciju mise', 'Solicitud de reserva de Misa'],
  ['Mass booking confirmation', 'หนังสือยืนยันการจองมิสซา', 'Conferma di prenotazione della Messa', 'Xác nhận đặt Thánh lễ', 'Potvrda rezervacije mise', 'Confirmación de reserva de Misa'],
  ['Mass booking declined', 'การจองมิสซาไม่ได้รับอนุมัติ', 'Prenotazione della Messa rifiutata', 'Yêu cầu đặt Thánh lễ bị từ chối', 'Rezervacija mise odbijena', 'Reserva de Misa rechazada'],
  ['This request is waiting for the administrators. It is not a confirmation.', 'คำขอนี้กำลังรอแอดมินพิจารณา ยังไม่ใช่การยืนยัน', 'La richiesta è in attesa degli amministratori. Non è una conferma.', 'Yêu cầu này đang chờ quản trị viên. Đây chưa phải là xác nhận.', 'Zahtjev čeka administratore. Ovo nije potvrda.', 'Esta solicitud espera a los administradores. No es una confirmación.'],
  ['The administrators are reviewing this request. It is not a confirmation.', 'แอดมินกำลังพิจารณาคำขอนี้ ยังไม่ใช่การยืนยัน', 'Gli amministratori stanno esaminando la richiesta. Non è una conferma.', 'Quản trị viên đang xem xét yêu cầu này. Đây chưa phải là xác nhận.', 'Administratori razmatraju zahtjev. Ovo nije potvrda.', 'Los administradores están revisando esta solicitud. No es una confirmación.'],
  ['The administrators have approved this booking.', 'แอดมินอนุมัติการจองนี้แล้ว', 'Gli amministratori hanno approvato la prenotazione.', 'Quản trị viên đã duyệt lượt đặt này.', 'Administratori su odobrili ovu rezervaciju.', 'Los administradores han aprobado esta reserva.'],
  ['The administrators have declined this request.', 'แอดมินไม่อนุมัติคำขอนี้', 'Gli amministratori hanno rifiutato la richiesta.', 'Quản trị viên đã từ chối yêu cầu này.', 'Administratori su odbili ovaj zahtjev.', 'Los administradores han rechazado esta solicitud.'],
  ['Concelebrants', 'ผู้ร่วมประกอบพิธี', 'Concelebranti', 'Đồng tế', 'Koncelebranti', 'Concelebrantes'],
  ['Ministers', 'ผู้ช่วยพิธี', 'Ministri', 'Người giúp lễ', 'Poslužitelji', 'Ministros'],
  ['None requested', 'ไม่ได้ขอ', 'Nessuno richiesto', 'Không yêu cầu', 'Nije zatraženo', 'Ninguno solicitado'],
  ['The photo could not be loaded, so it is not in this document.', 'โหลดรูปไม่ได้ จึงไม่มีรูปในเอกสารนี้', 'Impossibile caricare la foto, quindi non è nel documento.', 'Không tải được hình nên hình không có trong văn bản này.', 'Fotografija se nije mogla učitati pa je nema u dokumentu.', 'No se pudo cargar la foto, así que no está en este documento.'],
  ['No booking was chosen. Open a document from the list on your dashboard.', 'ยังไม่ได้เลือกการจอง เปิดเอกสารจากรายการในหน้าหลัก', 'Nessuna prenotazione scelta. Apri un documento dall’elenco nella tua bacheca.', 'Chưa chọn lượt đặt nào. Hãy mở văn bản từ danh sách trên bảng điều khiển.', 'Nije odabrana rezervacija. Otvorite dokument s popisa na nadzornoj ploči.', 'No se eligió ninguna reserva. Abre un documento desde la lista de tu panel.'],
  ['Booking {id} was not found, or it belongs to someone else.', 'ไม่พบการจอง {id} หรือเป็นของคนอื่น', 'La prenotazione {id} non esiste o appartiene a un’altra persona.', 'Không tìm thấy lượt đặt {id}, hoặc lượt đặt thuộc về người khác.', 'Rezervacija {id} nije pronađena ili pripada nekom drugom.', 'No se encontró la reserva {id}, o pertenece a otra persona.'],

  // ── แอดมิน ──
  ['Review bookings, approve new members and publish announcements.', 'พิจารณาการจอง อนุมัติสมาชิกใหม่ และลงประกาศ', 'Esamina le prenotazioni, approva i nuovi membri e pubblica avvisi.', 'Xét lượt đặt, duyệt thành viên mới và đăng thông báo.', 'Pregledajte rezervacije, odobrite nove članove i objavite obavijesti.', 'Revisa reservas, aprueba nuevos miembros y publica avisos.'],
  ['Decision', 'การตัดสิน', 'Decisione', 'Quyết định', 'Odluka', 'Decisión'],
  ['Loading bookings…', 'กำลังโหลดการจอง…', 'Caricamento prenotazioni…', 'Đang tải lượt đặt…', 'Učitavanje rezervacija…', 'Cargando reservas…'],
  ['Username', 'ชื่อผู้ใช้', 'Nome utente', 'Tên người dùng', 'Korisničko ime', 'Usuario'],
  ['Loading requests…', 'กำลังโหลดคำขอ…', 'Caricamento richieste…', 'Đang tải yêu cầu…', 'Učitavanje zahtjeva…', 'Cargando solicitudes…'],
  ['New announcement', 'ประกาศใหม่', 'Nuovo avviso', 'Thông báo mới', 'Nova obavijest', 'Nuevo aviso'],
  ['Title', 'หัวข้อ', 'Titolo', 'Tiêu đề', 'Naslov', 'Título'],
  ['Message', 'ข้อความ', 'Messaggio', 'Nội dung', 'Poruka', 'Mensaje'],
  ['Tag', 'ป้ายกำกับ', 'Etichetta', 'Nhãn', 'Oznaka', 'Etiqueta'],
  ['Date', 'วันที่', 'Data', 'Ngày', 'Datum', 'Fecha'],
  ['Publish now (visible to everyone)', 'เผยแพร่ทันที (ทุกคนเห็น)', 'Pubblica subito (visibile a tutti)', 'Đăng ngay (mọi người đều thấy)', 'Objavi odmah (vidljivo svima)', 'Publicar ahora (visible para todos)'],
  ['Publish announcement', 'ลงประกาศ', 'Pubblica avviso', 'Đăng thông báo', 'Objavi obavijest', 'Publicar aviso'],
  ['Visibility', 'การมองเห็น', 'Visibilità', 'Hiển thị', 'Vidljivost', 'Visibilidad'],
  ['Announcement published.', 'ลงประกาศแล้ว', 'Avviso pubblicato.', 'Đã đăng thông báo.', 'Obavijest je objavljena.', 'Aviso publicado.'],
  ['The announcement was not published', 'ลงประกาศไม่สำเร็จ', 'L’avviso non è stato pubblicato', 'Chưa đăng được thông báo', 'Obavijest nije objavljena', 'El aviso no se publicó'],
  ['No announcements yet. Write the first one with the form.', 'ยังไม่มีประกาศ เขียนประกาศแรกได้ในแบบฟอร์ม', 'Ancora nessun avviso. Scrivi il primo con il modulo.', 'Chưa có thông báo. Hãy viết thông báo đầu tiên bằng biểu mẫu.', 'Još nema obavijesti. Napišite prvu u obrascu.', 'Aún no hay avisos. Escribe el primero con el formulario.'],
  ['Hide from the public', 'ซ่อนจากคนทั่วไป', 'Nascondi al pubblico', 'Ẩn với công chúng', 'Sakrij od javnosti', 'Ocultar al público'],
  ['Show to the public', 'แสดงให้คนทั่วไปเห็น', 'Mostra al pubblico', 'Hiện cho công chúng', 'Prikaži javnosti', 'Mostrar al público'],
  ['Published', 'เผยแพร่แล้ว', 'Pubblicato', 'Đã đăng', 'Objavljeno', 'Publicado'],
  ['Hidden', 'ซ่อนอยู่', 'Nascosto', 'Đang ẩn', 'Skriveno', 'Oculto'],
  ['Delete', 'ลบ', 'Elimina', 'Xóa', 'Izbriši', 'Eliminar'],
  ['Delete this announcement? This cannot be undone.', 'ลบประกาศนี้ไหม? ลบแล้วกู้คืนไม่ได้', 'Eliminare questo avviso? L’operazione è irreversibile.', 'Xóa thông báo này? Không thể hoàn tác.', 'Izbrisati ovu obavijest? To se ne može poništiti.', '¿Eliminar este aviso? No se puede deshacer.'],
  ['The announcement was not deleted', 'ลบประกาศไม่สำเร็จ', 'L’avviso non è stato eliminato', 'Chưa xóa được thông báo', 'Obavijest nije izbrisana', 'El aviso no se eliminó'],
  ['The announcement was not updated', 'แก้ไขประกาศไม่สำเร็จ', 'L’avviso non è stato aggiornato', 'Chưa cập nhật được thông báo', 'Obavijest nije ažurirana', 'El aviso no se actualizó'],
  ['No bookings yet.', 'ยังไม่มีการจอง', 'Ancora nessuna prenotazione.', 'Chưa có lượt đặt nào.', 'Još nema rezervacija.', 'Aún no hay reservas.'],
  ['View photo', 'ดูรูป', 'Vedi foto', 'Xem hình', 'Pogledaj fotografiju', 'Ver foto'],
  ['New status', 'สถานะใหม่', 'Nuovo stato', 'Trạng thái mới', 'Novi status', 'Nuevo estado'],
  ['Note to the celebrant', 'ข้อความถึงผู้ประกอบพิธี', 'Nota per il celebrante', 'Ghi chú cho chủ tế', 'Napomena predvoditelju', 'Nota para el celebrante'],
  ['Save', 'บันทึก', 'Salva', 'Lưu', 'Spremi', 'Guardar'],
  ['The booking was not saved', 'บันทึกการจองไม่สำเร็จ', 'La prenotazione non è stata salvata', 'Chưa lưu được lượt đặt', 'Rezervacija nije spremljena', 'La reserva no se guardó'],
  ['Delete booking {id}', 'ลบการจอง {id}', 'Elimina la prenotazione {id}', 'Xóa lượt đặt {id}', 'Izbriši rezervaciju {id}', 'Eliminar la reserva {id}'],
  ['Delete this booking? It also disappears from the celebrant\'s dashboard and the public schedule. This cannot be undone.', 'ลบการจองนี้ไหม? การจองจะหายจากหน้าของผู้จองและตารางสาธารณะด้วย ลบแล้วกู้คืนไม่ได้', 'Eliminare questa prenotazione? Sparirà anche dalla bacheca del celebrante e dal calendario pubblico. L’operazione è irreversibile.', 'Xóa lượt đặt này? Lượt đặt cũng biến mất khỏi bảng điều khiển của chủ tế và lịch công khai. Không thể hoàn tác.', 'Izbrisati ovu rezervaciju? Nestat će i s nadzorne ploče predvoditelja i iz javnog rasporeda. To se ne može poništiti.', '¿Eliminar esta reserva? También desaparecerá del panel del celebrante y del calendario público. No se puede deshacer.'],
  ['The booking was not deleted', 'ลบการจองไม่สำเร็จ', 'La prenotazione non è stata eliminata', 'Chưa xóa được lượt đặt', 'Rezervacija nije izbrisana', 'La reserva no se eliminó'],
  ['It was already deleted, or you may not delete it.', 'ถูกลบไปแล้ว หรือคุณไม่มีสิทธิ์ลบ', 'È già stata eliminata o non hai il permesso di eliminarla.', 'Đã bị xóa trước đó, hoặc bạn không có quyền xóa.', 'Već je izbrisana ili je ne smijete izbrisati.', 'Ya se eliminó o no tienes permiso para eliminarla.'],
  ['No one is waiting for approval.', 'ไม่มีใครรออนุมัติ', 'Nessuno è in attesa di approvazione.', 'Không có ai đang chờ duyệt.', 'Nitko ne čeka odobrenje.', 'Nadie espera aprobación.'],
  ['Approve', 'อนุมัติ', 'Approva', 'Duyệt', 'Odobri', 'Aprobar'],
  ['Decline', 'ไม่อนุมัติ', 'Rifiuta', 'Từ chối', 'Odbij', 'Rechazar'],
  ['Requests could not be loaded. Refresh the page to try again.', 'โหลดคำขอไม่ได้ รีเฟรชหน้าแล้วลองใหม่', 'Impossibile caricare le richieste. Ricarica la pagina per riprovare.', 'Không tải được yêu cầu. Hãy tải lại trang để thử lại.', 'Zahtjevi se nisu mogli učitati. Osvježite stranicu i pokušajte ponovno.', 'No se pudieron cargar las solicitudes. Recarga la página para intentarlo de nuevo.'],
  ['Approve {name}?', 'อนุมัติ {name} ไหม?', 'Approvare {name}?', 'Duyệt {name}?', 'Odobriti {name}?', '¿Aprobar a {name}?'],
  ['Decline {name}?', 'ไม่อนุมัติ {name} ใช่ไหม?', 'Rifiutare {name}?', 'Từ chối {name}?', 'Odbiti {name}?', '¿Rechazar a {name}?'],
  ['The account was not updated', 'แก้ไขบัญชีไม่สำเร็จ', 'L’account non è stato aggiornato', 'Chưa cập nhật được tài khoản', 'Račun nije ažuriran', 'La cuenta no se actualizó'],

  // ── บัญชี ──
  ['Signed in as', 'เข้าสู่ระบบในชื่อ', 'Accesso effettuato come', 'Đang đăng nhập với tên', 'Prijavljeni ste kao', 'Sesión iniciada como'],
  ['Profile photo', 'รูปโปรไฟล์', 'Foto del profilo', 'Ảnh hồ sơ', 'Fotografija profila', 'Foto de perfil'],
  ['Your profile photo', 'รูปโปรไฟล์ของคุณ', 'La tua foto del profilo', 'Ảnh hồ sơ của bạn', 'Vaša fotografija profila', 'Tu foto de perfil'],
  ['Shown next to your name in the top bar. PNG, JPG or WebP; it is cropped to a square.', 'แสดงข้างชื่อของคุณที่แถบบน ใช้ PNG, JPG หรือ WebP รูปจะถูกตัดเป็นสี่เหลี่ยมจัตุรัส', 'Appare accanto al tuo nome nella barra in alto. PNG, JPG o WebP; viene ritagliata in un quadrato.', 'Hiển thị cạnh tên bạn ở thanh trên cùng. PNG, JPG hoặc WebP; hình được cắt thành hình vuông.', 'Prikazuje se uz vaše ime u gornjoj traci. PNG, JPG ili WebP; izrezuje se u kvadrat.', 'Aparece junto a tu nombre en la barra superior. PNG, JPG o WebP; se recorta en un cuadrado.'],
  ['Change password', 'เปลี่ยนรหัสผ่าน', 'Cambia password', 'Đổi mật khẩu', 'Promijeni lozinku', 'Cambiar contraseña'],
  ['Changing…', 'กำลังเปลี่ยน…', 'Modifica in corso…', 'Đang đổi…', 'Mijenjanje…', 'Cambiando…'],
  ['Current password', 'รหัสผ่านปัจจุบัน', 'Password attuale', 'Mật khẩu hiện tại', 'Trenutačna lozinka', 'Contraseña actual'],
  ['New password', 'รหัสผ่านใหม่', 'Nuova password', 'Mật khẩu mới', 'Nova lozinka', 'Contraseña nueva'],
  ['Confirm new password', 'ยืนยันรหัสผ่านใหม่', 'Conferma la nuova password', 'Xác nhận mật khẩu mới', 'Potvrdi novu lozinku', 'Confirmar contraseña nueva'],
  ['Choose a PNG, JPG or WebP image.', 'เลือกรูปที่เป็น PNG, JPG หรือ WebP', 'Scegli un’immagine PNG, JPG o WebP.', 'Hãy chọn hình PNG, JPG hoặc WebP.', 'Odaberite sliku PNG, JPG ili WebP.', 'Elige una imagen PNG, JPG o WebP.'],
  ['That image is over 10 MB. Choose a smaller one.', 'รูปใหญ่เกิน 10 MB เลือกรูปที่เล็กลง', 'L’immagine supera i 10 MB. Scegline una più piccola.', 'Hình lớn hơn 10 MB. Hãy chọn hình nhỏ hơn.', 'Slika je veća od 10 MB. Odaberite manju.', 'La imagen supera los 10 MB. Elige una más pequeña.'],
  ['Uploading your photo…', 'กำลังอัปโหลดรูป…', 'Caricamento della foto…', 'Đang tải hình lên…', 'Učitavanje fotografije…', 'Subiendo tu foto…'],
  ['That file could not be read as an image. Try another one.', 'เปิดไฟล์นี้เป็นรูปไม่ได้ ลองไฟล์อื่น', 'Il file non è leggibile come immagine. Provane un altro.', 'Không đọc được tệp này dưới dạng hình. Hãy thử tệp khác.', 'Datoteka se ne može pročitati kao slika. Pokušajte s drugom.', 'El archivo no se pudo leer como imagen. Prueba con otro.'],
  ['Photo updated.', 'เปลี่ยนรูปแล้ว', 'Foto aggiornata.', 'Đã cập nhật hình.', 'Fotografija je ažurirana.', 'Foto actualizada.'],
  ['Profile photos are not set up on the server yet. An administrator needs to run supabase/002_avatars.sql in Supabase.', 'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่ารูปโปรไฟล์ แอดมินต้องรัน supabase/002_avatars.sql ใน Supabase', 'Le foto del profilo non sono ancora configurate sul server. Un amministratore deve eseguire supabase/002_avatars.sql in Supabase.', 'Máy chủ chưa thiết lập ảnh hồ sơ. Quản trị viên cần chạy supabase/002_avatars.sql trong Supabase.', 'Fotografije profila još nisu postavljene na poslužitelju. Administrator mora pokrenuti supabase/002_avatars.sql u Supabaseu.', 'Las fotos de perfil aún no están configuradas en el servidor. Un administrador debe ejecutar supabase/002_avatars.sql en Supabase.'],
  ['The photo could not be saved. Try again in a moment.', 'บันทึกรูปไม่ได้ รอสักครู่แล้วลองใหม่', 'Impossibile salvare la foto. Riprova tra poco.', 'Không lưu được hình. Hãy thử lại sau giây lát.', 'Fotografija se nije mogla spremiti. Pokušajte ponovno za koji trenutak.', 'No se pudo guardar la foto. Inténtalo de nuevo en un momento.'],
  ['Removing your photo…', 'กำลังเอารูปออก…', 'Rimozione della foto…', 'Đang gỡ hình…', 'Uklanjanje fotografije…', 'Quitando tu foto…'],
  ['Photo removed. The default picture is back.', 'เอารูปออกแล้ว กลับไปใช้รูปเริ่มต้น', 'Foto rimossa. È tornata l’immagine predefinita.', 'Đã gỡ hình. Hình mặc định được dùng lại.', 'Fotografija je uklonjena. Vraćena je zadana slika.', 'Foto quitada. Vuelve la imagen predeterminada.'],
  ['The photo could not be removed. Try again in a moment.', 'เอารูปออกไม่ได้ รอสักครู่แล้วลองใหม่', 'Impossibile rimuovere la foto. Riprova tra poco.', 'Không gỡ được hình. Hãy thử lại sau giây lát.', 'Fotografija se nije mogla ukloniti. Pokušajte ponovno za koji trenutak.', 'No se pudo quitar la foto. Inténtalo de nuevo en un momento.'],
  ['Fill in all three password fields.', 'กรอกรหัสผ่านให้ครบทั้งสามช่อง', 'Compila tutti e tre i campi password.', 'Hãy điền cả ba ô mật khẩu.', 'Ispunite sva tri polja za lozinku.', 'Completa los tres campos de contraseña.'],
  ['Use a new password of at least 6 characters.', 'ตั้งรหัสใหม่อย่างน้อย 6 ตัว', 'Usa una nuova password di almeno 6 caratteri.', 'Hãy dùng mật khẩu mới có ít nhất 6 ký tự.', 'Nova lozinka mora imati najmanje 6 znakova.', 'Usa una contraseña nueva de al menos 6 caracteres.'],
  ['The two new passwords are different. Type them again.', 'รหัสใหม่ทั้งสองช่องไม่ตรงกัน พิมพ์ใหม่อีกครั้ง', 'Le due nuove password sono diverse. Riscrivile.', 'Hai mật khẩu mới không khớp. Hãy nhập lại.', 'Dvije nove lozinke se razlikuju. Upišite ih ponovno.', 'Las dos contraseñas nuevas son distintas. Escríbelas de nuevo.'],
  ['The new password is the same as the current one. Choose a different one.', 'รหัสใหม่เหมือนรหัสปัจจุบัน ตั้งรหัสอื่น', 'La nuova password è uguale a quella attuale. Scegline un’altra.', 'Mật khẩu mới trùng với mật khẩu hiện tại. Hãy chọn mật khẩu khác.', 'Nova lozinka jednaka je trenutačnoj. Odaberite drugu.', 'La contraseña nueva es igual a la actual. Elige otra.'],
  ['Changing your password…', 'กำลังเปลี่ยนรหัสผ่าน…', 'Modifica della password…', 'Đang đổi mật khẩu…', 'Mijenjanje lozinke…', 'Cambiando tu contraseña…'],
  ['Your current password is not right.', 'รหัสผ่านปัจจุบันไม่ถูกต้อง', 'La password attuale non è corretta.', 'Mật khẩu hiện tại không đúng.', 'Trenutačna lozinka nije točna.', 'Tu contraseña actual no es correcta.'],
  ['Password changed. Use the new one next time you log in.', 'เปลี่ยนรหัสผ่านแล้ว ครั้งหน้าให้ใช้รหัสใหม่', 'Password cambiata. Usa la nuova al prossimo accesso.', 'Đã đổi mật khẩu. Hãy dùng mật khẩu mới ở lần đăng nhập sau.', 'Lozinka je promijenjena. Novu koristite pri sljedećoj prijavi.', 'Contraseña cambiada. Usa la nueva la próxima vez que inicies sesión.'],

  // ── ยกเลิกการจอง / สมาชิก / รีเซ็ตรหัส ──
  ['Cancelled', 'ยกเลิกแล้ว', 'Annullata', 'Đã hủy', 'Otkazano', 'Cancelada'],
  ['Cancel', 'ยกเลิก', 'Annulla', 'Hủy', 'Otkaži', 'Cancelar'],
  ['Cancel booking {id}', 'ยกเลิกการจอง {id}', 'Annulla la prenotazione {id}', 'Hủy lượt đặt {id}', 'Otkaži rezervaciju {id}', 'Cancelar la reserva {id}'],
  ['Cancel this booking? The administrators will see that you cancelled it. To celebrate after all, you must book again.', 'ยกเลิกการจองนี้ไหม? แอดมินจะเห็นว่าคุณยกเลิก หากเปลี่ยนใจต้องจองใหม่', 'Annullare questa prenotazione? Gli amministratori vedranno che l’hai annullata. Se cambi idea, dovrai prenotare di nuovo.', 'Hủy lượt đặt này? Quản trị viên sẽ thấy bạn đã hủy. Nếu đổi ý, bạn phải đặt lại.', 'Otkazati ovu rezervaciju? Administratori će vidjeti da ste je otkazali. Ako se predomislite, morate ponovno rezervirati.', '¿Cancelar esta reserva? Los administradores verán que la cancelaste. Si cambias de idea, tendrás que reservar de nuevo.'],
  ['Booking {id} was cancelled.', 'ยกเลิกการจอง {id} แล้ว', 'La prenotazione {id} è stata annullata.', 'Đã hủy lượt đặt {id}.', 'Rezervacija {id} je otkazana.', 'La reserva {id} se canceló.'],
  ['This booking can no longer be cancelled.', 'การจองนี้ยกเลิกไม่ได้แล้ว', 'Questa prenotazione non può più essere annullata.', 'Không thể hủy lượt đặt này nữa.', 'Ova se rezervacija više ne može otkazati.', 'Esta reserva ya no se puede cancelar.'],
  ['The booking was not cancelled', 'ยกเลิกการจองไม่สำเร็จ', 'La prenotazione non è stata annullata', 'Chưa hủy được lượt đặt', 'Rezervacija nije otkazana', 'La reserva no se canceló'],
  ['Mass booking cancelled', 'การจองมิสซาถูกยกเลิก', 'Prenotazione della Messa annullata', 'Đã hủy đặt Thánh lễ', 'Rezervacija mise otkazana', 'Reserva de Misa cancelada'],
  ['This booking was cancelled. The Mass will not take place.', 'การจองนี้ถูกยกเลิกแล้ว จะไม่มีมิสซานี้', 'La prenotazione è stata annullata. La Messa non avrà luogo.', 'Lượt đặt này đã bị hủy. Thánh lễ sẽ không diễn ra.', 'Rezervacija je otkazana. Misa se neće održati.', 'Esta reserva se canceló. La Misa no se celebrará.'],
  ['This is not set up on the server yet. An administrator needs to run supabase/003_cancel_and_reset.sql in Supabase.', 'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่าส่วนนี้ แอดมินต้องรัน supabase/003_cancel_and_reset.sql ใน Supabase', 'Questa funzione non è ancora configurata sul server. Un amministratore deve eseguire supabase/003_cancel_and_reset.sql in Supabase.', 'Máy chủ chưa thiết lập chức năng này. Quản trị viên cần chạy supabase/003_cancel_and_reset.sql trong Supabase.', 'Ovo još nije postavljeno na poslužitelju. Administrator mora pokrenuti supabase/003_cancel_and_reset.sql u Supabaseu.', 'Esto aún no está configurado en el servidor. Un administrador debe ejecutar supabase/003_cancel_and_reset.sql en Supabase.'],
  ['Members', 'สมาชิก', 'Membri', 'Thành viên', 'Članovi', 'Miembros'],
  ['Waiting for approval', 'รออนุมัติ', 'In attesa di approvazione', 'Đang chờ duyệt', 'Čekaju odobrenje', 'En espera de aprobación'],
  ['Position', 'ตำแหน่ง', 'Incarico', 'Chức vụ', 'Služba', 'Cargo'],
  ['Approved members', 'สมาชิกที่อนุมัติแล้ว', 'Membri approvati', 'Thành viên đã duyệt', 'Odobreni članovi', 'Miembros aprobados'],
  ['Members could not be loaded. Refresh the page to try again.', 'โหลดรายชื่อสมาชิกไม่ได้ รีเฟรชหน้าแล้วลองใหม่', 'Impossibile caricare i membri. Ricarica la pagina per riprovare.', 'Không tải được thành viên. Hãy tải lại trang để thử lại.', 'Članovi se nisu mogli učitati. Osvježite stranicu i pokušajte ponovno.', 'No se pudieron cargar los miembros. Recarga la página para intentarlo de nuevo.'],
  ['The password was not reset', 'รีเซ็ตรหัสผ่านไม่สำเร็จ', 'La password non è stata reimpostata', 'Chưa đặt lại được mật khẩu', 'Lozinka nije ponovno postavljena', 'La contraseña no se restableció'],
  ['Copied', 'คัดลอกแล้ว', 'Copiata', 'Đã sao chép', 'Kopirano', 'Copiada'],
  ['Reset password', 'รีเซ็ตรหัสผ่าน', 'Reimposta password', 'Đặt lại mật khẩu', 'Ponovno postavi lozinku', 'Restablecer contraseña'],
  ['Reset the password of {name}? Their current password will stop working and they will be logged out.', 'รีเซ็ตรหัสผ่านของ {name} ไหม? รหัสเดิมจะใช้ไม่ได้ และจะถูกออกจากระบบ', 'Reimpostare la password di {name}? Quella attuale non funzionerà più e l’utente verrà disconnesso.', 'Đặt lại mật khẩu của {name}? Mật khẩu hiện tại sẽ không dùng được nữa và họ sẽ bị đăng xuất.', 'Ponovno postaviti lozinku za {name}? Trenutačna više neće vrijediti i korisnik će biti odjavljen.', '¿Restablecer la contraseña de {name}? La actual dejará de funcionar y se cerrará su sesión.'],
  ['Temporary password for {name}:', 'รหัสชั่วคราวของ {name}:', 'Password temporanea per {name}:', 'Mật khẩu tạm của {name}:', 'Privremena lozinka za {name}:', 'Contraseña temporal de {name}:'],
  ['It is shown only once. Send it privately; they must choose a new password when they log in.', 'แสดงครั้งเดียว ส่งให้เจ้าตัวทางข้อความส่วนตัว เมื่อล็อกอินแล้วต้องตั้งรหัสใหม่', 'Viene mostrata una sola volta. Inviala in privato; all’accesso dovrà sceglierne una nuova.', 'Chỉ hiển thị một lần. Hãy gửi riêng; họ phải chọn mật khẩu mới khi đăng nhập.', 'Prikazuje se samo jednom. Pošaljite je privatno; pri prijavi korisnik mora odabrati novu.', 'Se muestra una sola vez. Envíala en privado; al iniciar sesión deberá elegir una nueva.'],
  ['Copy', 'คัดลอก', 'Copia', 'Sao chép', 'Kopiraj', 'Copiar'],
  ['It could not be copied. Select the password and copy it yourself.', 'คัดลอกไม่ได้ เลือกรหัสแล้วคัดลอกเอง', 'Impossibile copiarla. Selezionala e copiala manualmente.', 'Không sao chép được. Hãy chọn mật khẩu và tự sao chép.', 'Kopiranje nije uspjelo. Označite lozinku i kopirajte je sami.', 'No se pudo copiar. Selecciona la contraseña y cópiala tú.'],
  ['An administrator reset your password. Choose a new one to continue; the current password is the temporary one you were given.', 'แอดมินรีเซ็ตรหัสผ่านให้คุณแล้ว ตั้งรหัสใหม่ก่อนใช้งานต่อ โดยช่องรหัสผ่านปัจจุบันให้ใส่รหัสชั่วคราวที่ได้รับ', 'Un amministratore ha reimpostato la tua password. Scegline una nuova per continuare; quella attuale è la password temporanea che hai ricevuto.', 'Quản trị viên đã đặt lại mật khẩu của bạn. Hãy chọn mật khẩu mới để tiếp tục; mật khẩu hiện tại là mật khẩu tạm bạn đã nhận.', 'Administrator je ponovno postavio vašu lozinku. Za nastavak odaberite novu; trenutačna je privremena lozinka koju ste dobili.', 'Un administrador restableció tu contraseña. Elige una nueva para continuar; la actual es la temporal que recibiste.'],

  // ── ล็อกอิน / สมัคร ──
  ['Logging in…', 'กำลังเข้าสู่ระบบ…', 'Accesso in corso…', 'Đang đăng nhập…', 'Prijava u tijeku…', 'Iniciando sesión…'],
  ['View the schedule', 'ดูตารางมิสซา', 'Vedi il calendario', 'Xem lịch lễ', 'Pogledaj raspored', 'Ver el calendario'],
  ['Welcome back', 'ยินดีต้อนรับกลับมา', 'Bentornato', 'Chào mừng trở lại', 'Dobro došli natrag', 'Hola de nuevo'],
  ['Log in to book and track your Masses.', 'เข้าสู่ระบบเพื่อจองและติดตามมิสซาของคุณ', 'Accedi per prenotare e seguire le tue Messe.', 'Đăng nhập để đặt và theo dõi Thánh lễ của bạn.', 'Prijavite se za rezerviranje i praćenje svojih misa.', 'Inicia sesión para reservar y seguir tus Misas.'],
  ['Password', 'รหัสผ่าน', 'Password', 'Mật khẩu', 'Lozinka', 'Contraseña'],
  ['Remember my username', 'จำชื่อผู้ใช้ของฉัน', 'Ricorda il mio nome utente', 'Nhớ tên người dùng', 'Zapamti moje korisničko ime', 'Recordar mi usuario'],
  ['New to the Basilica?', 'เพิ่งมาใหม่?', 'Nuovo nella Basilica?', 'Bạn mới đến Đền thờ?', 'Novi ste u Bazilici?', '¿Es tu primera vez en la Basílica?'],
  ['Forgot your password? Ask an administrator to reset it.', 'ลืมรหัสผ่าน? ขอให้แอดมินรีเซ็ตให้', 'Password dimenticata? Chiedi a un amministratore di reimpostarla.', 'Quên mật khẩu? Hãy nhờ quản trị viên đặt lại.', 'Zaboravili ste lozinku? Zamolite administratora da je ponovno postavi.', '¿Olvidaste tu contraseña? Pide a un administrador que la restablezca.'],
  ['Enter your username and password.', 'กรอกชื่อผู้ใช้และรหัสผ่าน', 'Inserisci nome utente e password.', 'Hãy nhập tên người dùng và mật khẩu.', 'Upišite korisničko ime i lozinku.', 'Escribe tu usuario y contraseña.'],
  ['That username or password is not right.', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'Nome utente o password non corretti.', 'Tên người dùng hoặc mật khẩu không đúng.', 'Korisničko ime ili lozinka nisu točni.', 'El usuario o la contraseña no son correctos.'],
  ['Your account request was declined. Contact an administrator if you think this is a mistake.', 'คำขอเปิดบัญชีไม่ได้รับอนุมัติ หากคิดว่าผิดพลาดให้ติดต่อแอดมิน', 'La tua richiesta di account è stata rifiutata. Se pensi sia un errore, contatta un amministratore.', 'Yêu cầu tài khoản của bạn đã bị từ chối. Nếu bạn cho là nhầm lẫn, hãy liên hệ quản trị viên.', 'Vaš zahtjev za račun je odbijen. Ako mislite da je riječ o pogrešci, obratite se administratoru.', 'Tu solicitud de cuenta fue rechazada. Si crees que es un error, contacta con un administrador.'],
  ['Your account is waiting for an administrator to approve it. Try again later.', 'บัญชีของคุณกำลังรอแอดมินอนุมัติ ลองใหม่ภายหลัง', 'Il tuo account è in attesa di approvazione da parte di un amministratore. Riprova più tardi.', 'Tài khoản của bạn đang chờ quản trị viên duyệt. Hãy thử lại sau.', 'Vaš račun čeka odobrenje administratora. Pokušajte ponovno kasnije.', 'Tu cuenta espera la aprobación de un administrador. Inténtalo más tarde.'],
  ['Sending your request…', 'กำลังส่งคำขอ…', 'Invio della richiesta…', 'Đang gửi yêu cầu…', 'Slanje zahtjeva…', 'Enviando tu solicitud…'],
  ['An administrator approves every new member before they can book.', 'แอดมินต้องอนุมัติสมาชิกใหม่ทุกคนก่อนจึงจะจองได้', 'Un amministratore approva ogni nuovo membro prima che possa prenotare.', 'Quản trị viên duyệt từng thành viên mới trước khi họ có thể đặt lễ.', 'Administrator odobrava svakog novog člana prije nego što može rezervirati.', 'Un administrador aprueba a cada nuevo miembro antes de que pueda reservar.'],
  ['Roblox username', 'ชื่อผู้ใช้ Roblox', 'Nome utente Roblox', 'Tên người dùng Roblox', 'Roblox korisničko ime', 'Usuario de Roblox'],
  ['3–32 characters: letters, numbers, dot, dash or underscore.', '3–32 ตัว: ตัวอักษรอังกฤษ ตัวเลข จุด ขีด หรือ _', '3–32 caratteri: lettere, numeri, punto, trattino o trattino basso.', '3–32 ký tự: chữ cái, số, dấu chấm, gạch ngang hoặc gạch dưới.', '3–32 znaka: slova, brojevi, točka, crtica ili podvlaka.', '3–32 caracteres: letras, números, punto, guion o guion bajo.'],
  ['At least 6 characters.', 'อย่างน้อย 6 ตัวอักษร', 'Almeno 6 caratteri.', 'Ít nhất 6 ký tự.', 'Najmanje 6 znakova.', 'Al menos 6 caracteres.'],
  ['Weak. A longer password is harder to guess.', 'ยังเดาง่าย รหัสที่ยาวกว่านี้จะเดายากขึ้น', 'Debole. Una password più lunga è più difficile da indovinare.', 'Yếu. Mật khẩu dài hơn sẽ khó đoán hơn.', 'Slaba. Dulju lozinku teže je pogoditi.', 'Débil. Una contraseña más larga es más difícil de adivinar.'],
  ['Good.', 'ดี', 'Buona.', 'Tốt.', 'Dobra.', 'Buena.'],
  ['Strong.', 'ปลอดภัยมาก', 'Forte.', 'Mạnh.', 'Jaka.', 'Fuerte.'],
  ['Confirm password', 'ยืนยันรหัสผ่าน', 'Conferma password', 'Xác nhận mật khẩu', 'Potvrdi lozinku', 'Confirmar contraseña'],
  ['Discord username', 'ชื่อผู้ใช้ Discord', 'Nome utente Discord', 'Tên người dùng Discord', 'Discord korisničko ime', 'Usuario de Discord'],
  ['Helps administrators reach you about your bookings.', 'ช่วยให้แอดมินติดต่อคุณเรื่องการจองได้', 'Aiuta gli amministratori a contattarti per le tue prenotazioni.', 'Giúp quản trị viên liên hệ với bạn về các lượt đặt.', 'Pomaže administratorima da vas kontaktiraju o rezervacijama.', 'Ayuda a los administradores a contactarte sobre tus reservas.'],
  ['I will use this portal in good faith and follow the community\'s rules.', 'ฉันจะใช้เว็บนี้ด้วยความสุจริตและทำตามกฎของชุมชน', 'Userò il portale in buona fede e rispetterò le regole della comunità.', 'Tôi sẽ dùng trang này với thiện ý và tuân theo quy định của cộng đồng.', 'Koristit ću portal u dobroj vjeri i poštovati pravila zajednice.', 'Usaré este portal de buena fe y seguiré las normas de la comunidad.'],
  ['Send request', 'ส่งคำขอ', 'Invia richiesta', 'Gửi yêu cầu', 'Pošalji zahtjev', 'Enviar solicitud'],
  ['Sending…', 'กำลังส่ง…', 'Invio…', 'Đang gửi…', 'Slanje…', 'Enviando…'],
  ['Already approved?', 'อนุมัติแล้วใช่ไหม?', 'Già approvato?', 'Đã được duyệt?', 'Već ste odobreni?', '¿Ya tienes la aprobación?'],
  ['Request sent', 'ส่งคำขอแล้ว', 'Richiesta inviata', 'Đã gửi yêu cầu', 'Zahtjev je poslan', 'Solicitud enviada'],
  ['An administrator will review your account. Try logging in later; you can book Masses once you are approved.', 'แอดมินจะตรวจบัญชีของคุณ ลองเข้าสู่ระบบภายหลัง เมื่ออนุมัติแล้วจะจองมิสซาได้', 'Un amministratore esaminerà il tuo account. Prova ad accedere più tardi; potrai prenotare quando sarai approvato.', 'Quản trị viên sẽ xem xét tài khoản của bạn. Hãy thử đăng nhập sau; bạn có thể đặt lễ khi được duyệt.', 'Administrator će pregledati vaš račun. Pokušajte se prijaviti kasnije; mise možete rezervirati nakon odobrenja.', 'Un administrador revisará tu cuenta. Intenta iniciar sesión más tarde; podrás reservar Misas cuando te aprueben.'],
  ['Go to log in', 'ไปหน้าเข้าสู่ระบบ', 'Vai all’accesso', 'Đến trang đăng nhập', 'Idi na prijavu', 'Ir a iniciar sesión'],
  ['Fill in your username and both password fields.', 'กรอกชื่อผู้ใช้และรหัสผ่านทั้งสองช่อง', 'Inserisci il nome utente ed entrambi i campi password.', 'Hãy điền tên người dùng và cả hai ô mật khẩu.', 'Ispunite korisničko ime i oba polja za lozinku.', 'Completa el usuario y los dos campos de contraseña.'],
  ['Usernames are 3–32 characters: letters, numbers, dot, dash or underscore.', 'ชื่อผู้ใช้ต้องมี 3–32 ตัว: ตัวอักษรอังกฤษ ตัวเลข จุด ขีด หรือ _', 'Il nome utente ha 3–32 caratteri: lettere, numeri, punto, trattino o trattino basso.', 'Tên người dùng gồm 3–32 ký tự: chữ cái, số, dấu chấm, gạch ngang hoặc gạch dưới.', 'Korisničko ime ima 3–32 znaka: slova, brojevi, točka, crtica ili podvlaka.', 'El usuario tiene 3–32 caracteres: letras, números, punto, guion o guion bajo.'],
  ['Use a password of at least 6 characters.', 'ใช้รหัสผ่านอย่างน้อย 6 ตัว', 'Usa una password di almeno 6 caratteri.', 'Hãy dùng mật khẩu có ít nhất 6 ký tự.', 'Lozinka mora imati najmanje 6 znakova.', 'Usa una contraseña de al menos 6 caracteres.'],
  ['The two passwords are different. Type them again.', 'รหัสผ่านทั้งสองช่องไม่ตรงกัน พิมพ์ใหม่อีกครั้ง', 'Le due password sono diverse. Riscrivile.', 'Hai mật khẩu không khớp. Hãy nhập lại.', 'Dvije lozinke se razlikuju. Upišite ih ponovno.', 'Las dos contraseñas son distintas. Escríbelas de nuevo.'],
  ['Tick the box to confirm you will follow the community rules.', 'ติ๊กช่องเพื่อยืนยันว่าจะทำตามกฎของชุมชน', 'Spunta la casella per confermare che rispetterai le regole della comunità.', 'Hãy đánh dấu ô để xác nhận bạn sẽ tuân theo quy định cộng đồng.', 'Označite okvir i potvrdite da ćete poštovati pravila zajednice.', 'Marca la casilla para confirmar que seguirás las normas de la comunidad.'],
  ['That username is already taken. Choose another one.', 'ชื่อผู้ใช้นี้มีคนใช้แล้ว เลือกชื่ออื่น', 'Questo nome utente è già in uso. Scegline un altro.', 'Tên người dùng này đã có người dùng. Hãy chọn tên khác.', 'To je korisničko ime zauzeto. Odaberite drugo.', 'Ese usuario ya está en uso. Elige otro.'],
];

const LANG_KEY = 'spb_pmb_lang';
const LANG = (() => {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (_) {}
  return [saved, ...(navigator.languages || [])].map(l => String(l || '').slice(0, 2).toLowerCase())
    .find(l => Object.hasOwn(LANGS, l)) || 'en';
})();

const DICT = new Map(STRINGS.map(row => [row[0], row[Object.keys(LANGS).indexOf(LANG)] || row[0]]));

/** แปลข้อความ แล้วแทน {name} ด้วยค่าใน vars */
function t(text, vars = {}) {
  return (DICT.get(text) || text).replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
}

/* ใช้ปี ค.ศ. ทุกภาษา ให้ตรงกับช่องเลือกวันที่และตาราง (locale th ปกติแสดงปี พ.ศ.) */
const DATE_LOCALE = { en: 'en-GB', th: 'th-u-ca-gregory' }[LANG] || LANG;

/* ─── แปลหน้า HTML + เมนูเลือกภาษา ─── */
document.documentElement.lang = LANG;

function translatePage() {
  document.title = document.title.split(' · ').map(s => t(s)).join(' · ');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.data.trim().replace(/\s+/g, ' ');
    if (DICT.has(text)) node.data = node.data.replace(/\S[\s\S]*\S|\S/, () => t(text));
  }
  for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
    document.querySelectorAll(`[${attr}]`).forEach(el => el.setAttribute(attr, t(el.getAttribute(attr))));
  }
}

function addLanguageMenu() {
  const select = document.createElement('select');
  select.className = 'lang';
  select.setAttribute('aria-label', t('Language'));
  for (const [code, name] of Object.entries(LANGS)) select.add(new Option(name, code, false, code === LANG));
  select.addEventListener('change', () => {
    try { localStorage.setItem(LANG_KEY, select.value); } catch (_) {}
    window.location.reload();
  });
  const nav = document.querySelector('.topbar__nav');
  if (nav) nav.after(select);
  else document.querySelector('.auth__top, .hero__nav').lastElementChild.before(select);
}

translatePage();
addLanguageMenu();
