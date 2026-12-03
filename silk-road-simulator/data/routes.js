/**
 * Dữ liệu Con Đường Tơ Lụa — Tọa độ bám sát bản đồ mới (1024x571, hệ 0–100% theo X, Y)
 * - Đường bộ: Xuất phát Quảng Châu -> 5 Checkpoint (Tràng An, Đôn Hoàng, Samarkand, Isfahan, Constantinople)
 * - Đường biển: Xuất phát Tuyền Châu -> 5 Checkpoint (Eo biển Malacca, Calicut, Alexandria, Athens, Constantinople)
 * Ngân hàng 60 câu hỏi lịch sử đa dạng (6 câu/checkpoint) hỗ trợ random không trùng lặp.
 */

window.SILK_ROAD_DATA = {
  cargoItems: [
    { id: 'silk', name: 'Tơ lụa', icon: '🧵', color: '#c0392b', accent: '#f1c40f' },
    { id: 'porcelain', name: 'Gốm sứ', icon: '🏺', color: '#2980b9', accent: '#ecf0f1' },
    { id: 'tea', name: 'Trà quý', icon: '🍵', color: '#27ae60', accent: '#d4ac0d' },
    { id: 'paper', name: 'Giấy & Kinh thư', icon: '📜', color: '#d35400', accent: '#f7dc6f' },
    { id: 'spices', name: 'Gia vị & Ngọc', icon: '✨', color: '#8e44ad', accent: '#f39c12' }
  ],

  routes: {
    land: {
      id: 'land',
      name: 'Con đường bộ',
      shortName: 'Đường bộ',
      vehicleName: 'Đoàn ngựa thương nhân',
      vehicleIcon: '🐎',
      color: '#a92c25',
      glowColor: 'rgba(169, 44, 37, 0.45)',
      accentColor: '#e6a832',
      startPoint: {
        id: 'quang-chau',
        name: 'Quảng Châu',
        subtitle: 'Điểm xuất phát',
        x: 86.2,
        y: 41.8,
        description:
          'Đầu mối giao thương sầm uất miền Nam Trung Hoa, nơi tập kết tơ lụa, trà và gốm sứ để vận chuyển ngược lên kinh đô Tràng An.'
      },
      summary:
        'Khởi hành bằng ngựa từ Quảng Châu qua kinh đô Tràng An, vượt sa mạc Gobi, thảo nguyên Trung Á và cao nguyên Ba Tư tới Constantinople.',
      checkpoints: [
        {
          id: 'trang-an',
          name: 'Tràng An',
          region: 'Kinh đô phương Đông',
          x: 82.8,
          y: 36.2,
          labelPos: 'bottom',
          waypoints: [
            [86.2, 41.8],
            [85.5, 39.2],
            [84.4, 37.2],
            [82.8, 36.2]
          ],
          obstacleAt: 0.52,
          obstacle: {
            type: 'flood',
            name: 'Lũ quét & Sông lớn',
            badge: 'Chướng ngại 1/5',
            narrative:
              'Mưa lớn làm nước sông dâng cao cuồn cuộn trên tuyến đường từ Quảng Châu ngược ra kinh đô Tràng An!',
            clearText: 'Nước lũ rút nhanh, cầu gỗ vững vàng! Đoàn ngựa tiến thẳng vào kinh đô Tràng An.',
            failText: 'Dòng nước xiết làm trượt chân ngựa, một kiện hàng quý rơi xuống bờ sông!'
          },
          questions: [
            {
              id: 'land-ta-1',
              prompt:
                'Kinh đô Tràng An (nay là Tây An) giữ vai trò quan trọng như thế nào trên Con đường tơ lụa trên bộ?',
              options: [
                'Là trung tâm xuất phát phía Đông và đại đô thị hội tụ thương nhân, sứ giả khắp Á – Âu',
                'Là một hòn đảo nhỏ nằm giữa Ấn Độ Dương',
                'Là hải cảng nằm bên bờ Địa Trung Hải',
                'Là pháo đài băng giá ở vùng Bắc Cực'
              ],
              correctIndex: 0,
              fact: 'Tràng An từng là kinh đô huy hoàng của nhiều triều đại lớn như Hán và Đường, với hai khu chợ Đông – Tây tấp nập thương nhân từ khắp Trung Á và Ba Tư.'
            },
            {
              id: 'land-ta-2',
              prompt:
                'Hàng hóa từ miền Nam Trung Hoa như Quảng Châu khi tập kết về Tràng An để đưa sang phương Tây chủ yếu gồm những mặt hàng nổi tiếng nào?',
              options: [
                'Tơ lụa, gốm sứ, trà và đồ sơn mài tinh xảo',
                'Ô tô điện và máy bay phản lực',
                'Lông thú Bắc Cực và dầu cá voi',
                'Ngô, khoai tây và ca cao châu Mỹ'
              ],
              correctIndex: 0,
              fact: 'Sự kết nối nội địa giữa các trung tâm sản xuất miền Nam như Quảng Châu với kinh đô Tràng An đã cung cấp nguồn hàng khổng lồ cho toàn tuyến Con đường tơ lụa.'
            },
            {
              id: 'land-ta-3',
              prompt:
                'Vào thời nhà Đường, vì sao Quảng Châu và Tràng An đều có rất đông thương nhân Ả Rập, Ba Tư và Trung Á sinh sống, buôn bán?',
              options: [
                'Nhà Đường thi hành chính sách mở cửa giao thương và bảo trợ các thương điếm quốc tế',
                'Vì châu Âu lúc đó bị chìm hoàn toàn dưới nước biển',
                'Vì luật pháp cấm người bản địa tham gia buôn bán',
                'Vì chỉ có hai thành phố này mới có nước ngọt'
              ],
              correctIndex: 0,
              fact: 'Thời Đường là giai đoạn hoàng kim của Con đường tơ lụa; cả Quảng Châu lẫn Tràng An đều là những đô thị quốc tế đa văn hóa, đa tôn giáo bậc nhất thế giới.'
            },
            {
              id: 'land-ta-4',
              prompt:
                'Quảng Châu (miền Nam Trung Hoa) có vị trí đặc biệt gì trong toàn bộ mạng lưới Con đường tơ lụa?',
              options: [
                'Là điểm kết nối quan trọng giữa tuyến đường bộ nội địa lên Tràng An với thương mại đường biển',
                'Nằm ngay giữa sa mạc Sahara ở châu Phi',
                'Là thủ đô cổ đại của đế quốc La Mã',
                'Nằm trên đỉnh dãy núi Himalaya cao nhất thế giới'
              ],
              correctIndex: 0,
              fact: 'Quảng Châu là cửa ngõ giao thương hàng đầu ở phía Nam Trung Hoa, nơi hàng hóa vừa có thể đi đường biển ra thế giới vừa vận chuyển lên phía Bắc tới Tràng An.'
            },
            {
              id: 'land-ta-5',
              prompt:
                'Tại kinh đô Tràng An thời nhà Đường, công trình Phật giáo nổi tiếng nào được xây dựng để lưu giữ kinh Phật mà nhà sư Huyền Trang thỉnh từ Ấn Độ về theo Con đường tơ lụa?',
              options: [
                'Tháp Đại Nhạn (Đại Nhạn Tháp)',
                'Đền Taj Mahal',
                'Tháp nghiêng Pisa',
                'Kim tự tháp Khufu'
              ],
              correctIndex: 0,
              fact: 'Tháp Đại Nhạn ở Tràng An (Tây An) là biểu tượng rực rỡ của giao lưu văn hóa – tôn giáo trên Con đường tơ lụa, gắn liền với hành trình 17 năm thỉnh kinh của ngài Huyền Trang.'
            },
            {
              id: 'land-ta-6',
              prompt:
                'Để vận chuyển hàng hóa nặng và số lượng lớn từ các vùng sản xuất miền Nam lên Tràng An trước khi xuất phát sang Tây Vực, người Trung Hoa cổ đại đã kết hợp đường bộ với mạng lưới nào?',
              options: [
                'Hệ thống sông ngòi và kênh đào (như Đại Vận Hà)',
                'Đường sắt cao tốc chạy điện',
                'Đường hàng không vận tải',
                'Tuyến tàu điện ngầm xuyên núi'
              ],
              correctIndex: 0,
              fact: 'Hệ thống giao thông đường bộ kết hợp kênh đào và sông lớn giúp tập kết tơ lụa, trà và gốm sứ về Tràng An nhanh chóng trước khi các đoàn Caravan tiến về phía Tây.'
            }
          ]
        },
        {
          id: 'don-hoang',
          name: 'Đôn Hoàng',
          region: 'Cửa ngõ sa mạc Gobi',
          x: 68.2,
          y: 29.5,
          labelPos: 'bottom',
          waypoints: [
            [82.8, 36.2],
            [79.5, 34.0],
            [76.0, 29.8],
            [72.5, 27.5],
            [68.2, 29.5]
          ],
          obstacleAt: 0.56,
          obstacle: {
            type: 'sandstorm',
            name: 'Bão cát sa mạc',
            badge: 'Chướng ngại 2/5',
            narrative:
              'Gió sa mạc Gobi cuộn lên dữ dội! Một cơn bão cát mịt mù đang chặn lối đoàn ngựa từ Tràng An tiến về Đôn Hoàng.',
            clearText: 'Gió lặng, cát tan! Đoàn thương nhân tiến thẳng vào Đôn Hoàng.',
            failText: 'Cơn bão quá mạnh khiến một kiện hàng văng khỏi lưng ngựa!'
          },
          questions: [
            {
              id: 'land-dh-1',
              prompt:
                'Mặt hàng nổi tiếng nhất của Trung Hoa cổ đại đã mang lại tên gọi cho "Con đường tơ lụa" là gì?',
              options: [
                'Lụa tơ tằm tinh xảo',
                'Đá quý và kim cương',
                'Len cừu và thảm dệt',
                'Dầu ô-liu và rượu vang'
              ],
              correctIndex: 0,
              fact: 'Tơ lụa Trung Hoa từng quý ngang vàng ở đế quốc La Mã, trở thành biểu tượng cho tuyến giao thương huyền thoại nối liền Đông – Tây.'
            },
            {
              id: 'land-dh-2',
              prompt:
                'Vào thế kỷ II TCN (thời nhà Hán), vị sứ giả nào được xem là người tiên phong khai mở tuyến Con đường tơ lụa trên bộ sang Tây Vực?',
              options: ['Trương Khiên', 'Trịnh Hòa', 'Marco Polo', 'Tư Mã Thiên'],
              correctIndex: 0,
              fact: 'Chuyến đi sứ Tây Vực đầy gian nan của Trương Khiên dưới thời Hán Vũ Đế đã mở ra mạng lưới giao thương liên lục địa kéo dài hơn một thiên niên kỷ.'
            },
            {
              id: 'land-dh-3',
              prompt:
                'Hành lang địa lý chiến lược nào dẫn từ Tràng An vượt qua vùng đất khô cằn để tiến thẳng tới ốc đảo Đôn Hoàng?',
              options: ['Hành lang Hà Tây', 'Eo biển Gibraltar', 'Kênh đào Panama', 'Đồng bằng sông Amazon'],
              correctIndex: 0,
              fact: 'Hành lang Hà Tây (tỉnh Cam Túc ngày nay) là dải đất hẹp kẹp giữa núi Kỳ Liên và sa mạc Gobi, đóng vai trò yết hầu nối Tràng An với Đôn Hoàng và Tây Vực.'
            },
            {
              id: 'land-dh-4',
              prompt:
                'Quần thể di tích nghệ thuật Phật giáo nổi tiếng bậc nhất tại ốc đảo Đôn Hoàng trên Con đường tơ lụa là gì?',
              options: [
                'Hang Mạc Cao (Thiên Phật Động)',
                'Đấu trường La Mã',
                'Kim tự tháp Giza',
                'Đền Parthenon'
              ],
              correctIndex: 0,
              fact: 'Hang Mạc Cao ở Đôn Hoàng lưu giữ hàng trăm hang động với bích họa, tượng Phật và hàng vạn cuộn kinh thư cổ bằng nhiều ngôn ngữ dọc Con đường tơ lụa.'
            },
            {
              id: 'land-dh-5',
              prompt:
                'Thuật ngữ "Con đường tơ lụa" (Seidenstraße) lần đầu tiên được đặt ra vào thế kỷ XIX bởi nhà địa lý người nước nào?',
              options: [
                'Đức (Ferdinand von Richthofen)',
                'Pháp (Napoléon Bonaparte)',
                'Anh (Isaac Newton)',
                'Tây Ban Nha (Christopher Columbus)'
              ],
              correctIndex: 0,
              fact: 'Năm 1877, nhà địa lý học người Đức Ferdinand von Richthofen đã đặt tên cho mạng lưới giao thương cổ đại này là "Seidenstraße" — Con đường tơ lụa.'
            },
            {
              id: 'land-dh-6',
              prompt:
                'Để vượt qua những vùng sa mạc khô nóng như Gobi và Taklamakan, các đoàn thương nhân thường dựa vào đâu để nghỉ chân và tiếp nước?',
              options: [
                'Các thành phố ốc đảo như Đôn Hoàng, Thổ Lỗ Phồn, Kashgar',
                'Các tàu phá băng trên sông băng',
                'Các tuyến đường sắt xuyên sa mạc',
                'Các hải cảng ven Đại Tây Dương'
              ],
              correctIndex: 0,
              fact: 'Chuỗi ốc đảo ven rìa sa mạc được cấp nước từ tuyết tan trên dãy Thiên Sơn và Côn Lôn chính là "mạch sống" nuôi dưỡng Con đường tơ lụa trên bộ.'
            }
          ]
        },
        {
          id: 'samarkand',
          name: 'Samarkand',
          region: 'Viên ngọc xanh Trung Á',
          x: 48.9,
          y: 27.2,
          labelPos: 'bottom',
          waypoints: [
            [68.2, 29.5],
            [64.0, 32.8],
            [59.5, 33.5],
            [56.0, 29.0],
            [53.5, 27.2],
            [48.9, 27.2]
          ],
          obstacleAt: 0.52,
          obstacle: {
            type: 'bandits',
            name: 'Cướp sa mạc',
            badge: 'Chướng ngại 3/5',
            narrative:
              'Nguy hiểm! Một nhóm cướp sa mạc cưỡi ngựa phóng tới chặn đường đoàn buôn trên hành trình tới Samarkand!',
            clearText: 'Trí tuệ vượt trội! Bọn cướp bị đánh lùi và tháo chạy tán loạn.',
            failText: 'Trong lúc hỗn loạn vượt vòng vây, đoàn ngựa làm rơi một kiện hàng quý!'
          },
          questions: [
            {
              id: 'land-sm-1',
              prompt:
                'Bên cạnh hàng hóa, tôn giáo lớn nào từ Ấn Độ đã theo chân các thương nhân và nhà sư truyền bá mạnh mẽ qua Đôn Hoàng vào Trung Quốc?',
              options: ['Phật giáo', 'Thần đạo', 'Tân giáo', 'Anh giáo'],
              correctIndex: 0,
              fact: 'Phật giáo truyền từ Ấn Độ qua Trung Á và Đôn Hoàng vào Trung Quốc, rồi tiếp tục lan sang Triều Tiên, Nhật Bản và Việt Nam.'
            },
            {
              id: 'land-sm-2',
              prompt:
                'Thành phố cổ Samarkand nằm ở khu vực nào và giữ vai trò gì trên Con đường tơ lụa?',
              options: [
                'Trung Á — nút giao thương sầm uất giữa Trung Hoa, Ấn Độ và Ba Tư',
                'Tây Âu — hải cảng lớn nhất Đại Tây Dương',
                'Đông Nam Á — thủ phủ nghề đóng tàu',
                'Bắc Phi — trung tâm khai thác vàng'
              ],
              correctIndex: 0,
              fact: 'Samarkand (nay thuộc Uzbekistan) được mệnh danh là "Viên ngọc xanh" của Trung Á, nơi hội tụ thương nhân, học giả và nghệ nhân khắp lục địa Á – Âu.'
            },
            {
              id: 'land-sm-3',
              prompt:
                'Nhóm thương nhân trung gian nổi tiếng bậc nhất vùng Trung Á (quê hương quanh Samarkand) đã thống trị hoạt động buôn bán trên Con đường tơ lụa nhiều thế kỷ là ai?',
              options: [
                'Người Sogdia (Túc Đặc)',
                'Người Viking Bắc Âu',
                'Người Maya châu Mỹ',
                'Người Maori châu Đại Dương'
              ],
              correctIndex: 0,
              fact: 'Người Sogdia thông thạo nhiều ngôn ngữ và thiết lập mạng lưới thương điếm trải dài từ Samarkand đến tận Tràng An, giúp hàng hóa lưu thông liên tục.'
            },
            {
              id: 'land-sm-4',
              prompt:
                'Ngoài ngựa, loài vật thồ hàng nào được mệnh danh là "con tàu của sa mạc" không thể thiếu trong các đoàn buôn vượt Trung Á?',
              options: [
                'Lạc đà hai bướu (lạc đà Bactria)',
                'Tuần lộc Bắc Cực',
                'Voi châu Phi',
                'Gấu trắng vùng cực'
              ],
              correctIndex: 0,
              fact: 'Lạc đà hai bướu Bactria chịu được cái lạnh khắc nghiệt của thảo nguyên và cái nóng sa mạc, có thể chở tới hàng trăm kilôgam tơ lụa đi xa nhiều ngày không cần nước.'
            },
            {
              id: 'land-sm-5',
              prompt:
                'Để đối phó với cướp sa mạc và địa hình hiểm trở, các thương nhân trên Con đường tơ lụa thường tổ chức di chuyển theo hình thức nào?',
              options: [
                'Đi theo từng đoàn lớn có vũ trang bảo vệ (Caravan) và nghỉ tại trạm dịch (Caravanserai)',
                'Mỗi thương nhân đi bộ một mình vào ban đêm',
                'Vận chuyển hàng bằng khinh khí cầu',
                'Chỉ đi vào mùa đông khi bão tuyết dày đặc'
              ],
              correctIndex: 0,
              fact: 'Các đoàn Caravan gồm hàng chục đến hàng trăm con ngựa, lạc đà cùng lính hộ tống; dọc đường có hệ thống quán trọ kiên cố gọi là Caravanserai.'
            },
            {
              id: 'land-sm-6',
              prompt:
                'Loại nông sản nào từ vùng Trung Á và Tây Á đã theo Con đường tơ lụa du nhập vào Trung Quốc cổ đại?',
              options: [
                'Nho, lựu, óc chó và cỏ linh lăng',
                'Ngô và khoai tây từ châu Mỹ',
                'Cây cao su Nam Mỹ',
                'Kiwi từ New Zealand'
              ],
              correctIndex: 0,
              fact: 'Sự giao lưu trên Con đường tơ lụa đã làm phong phú bữa ăn của nhân loại: nho, lựu, vừng, tỏi từ Tây Vực sang phương Đông, còn đào, mơ, cam, trà từ phương Đông sang phương Tây.'
            }
          ]
        },
        {
          id: 'isfahan',
          name: 'Isfahan',
          region: 'Kinh đô Ba Tư huy hoàng',
          x: 39.5,
          y: 36.5,
          labelPos: 'top',
          waypoints: [
            [48.9, 27.2],
            [46.5, 31.0],
            [45.0, 35.0],
            [42.5, 36.2],
            [39.5, 36.5]
          ],
          obstacleAt: 0.56,
          obstacle: {
            type: 'landslide',
            name: 'Đá lở đèo núi',
            badge: 'Chướng ngại 4/5',
            narrative:
              'Đá từ sườn núi cao nguyên Ba Tư bất ngờ lở xuống, chắn ngang con đường đèo dẫn vào Isfahan!',
            clearText: 'Đường đèo đã được khai thông! Đoàn ngựa an toàn tiến vào Isfahan.',
            failText: 'Đoàn ngựa phải men theo vách đá hiểm trở và làm rơi mất một kiện hàng!'
          },
          questions: [
            {
              id: 'land-is-1',
              prompt:
                'Phát minh kỹ thuật quan trọng nào của Trung Hoa đã truyền sang Trung Á (Samarkand), Ba Tư rồi lan tới châu Âu nhờ Con đường tơ lụa?',
              options: [
                'Kỹ thuật làm giấy và nghề in',
                'Động cơ hơi nước',
                'Máy dệt chạy điện',
                'Kính thiên văn hiện đại'
              ],
              correctIndex: 0,
              fact: 'Kỹ thuật làm giấy từ Trung Quốc truyền tới Samarkand (thế kỷ VIII), lan qua thế giới Ba Tư – Ả Rập rồi vào châu Âu, thúc đẩy sự bùng nổ tri thức nhân loại.'
            },
            {
              id: 'land-is-2',
              prompt:
                'Các thương nhân Ba Tư tại Isfahan thường trao đổi mặt hàng đặc trưng nào với đoàn thương nhân phương Đông?',
              options: [
                'Thảm dệt tinh xảo, thủy tinh, hương liệu và ngựa tốt',
                'Khoai tây và ca cao từ châu Mỹ',
                'Máy móc công nghiệp nặng',
                'Gỗ thông Bắc Âu'
              ],
              correctIndex: 0,
              fact: 'Ba Tư (Iran ngày nay) là cầu nối văn minh cực kỳ quan trọng; thảm Ba Tư, đồ thủy tinh, nghệ tây và kiến trúc mái vòm xanh nổi tiếng khắp Con đường tơ lụa.'
            },
            {
              id: 'land-is-3',
              prompt:
                'Khu vực Ba Tư (với các đô thị lớn như Isfahan) thuộc lãnh thổ quốc gia hiện đại nào ngày nay?',
              options: ['Iran', 'Ai Cập', 'Hy Lạp', 'Ấn Độ'],
              correctIndex: 0,
              fact: 'Đế chế Ba Tư cổ đại và trung đại nằm trên vùng cao nguyên Iran ngày nay — vị trí bản lề giữa Trung Á, Ấn Độ và khu vực Địa Trung Hải.'
            },
            {
              id: 'land-is-4',
              prompt:
                'Trong thời kỳ giao lưu rực rỡ trên Con đường tơ lụa, các học giả Ba Tư – Ả Rập đã đóng góp to lớn trong lĩnh vực nào rồi truyền sang châu Âu?',
              options: [
                'Toán học (Đại số, chữ số Ấn – Ả Rập), thiên văn học và y học',
                'Công nghệ chế tạo máy bay phản lực',
                'Lập trình máy tính điện tử',
                'Kỹ thuật trồng lúa nước ở Nam Cực'
              ],
              correctIndex: 0,
              fact: 'Tri thức toán học (như thuật toán và đại số của nhà bác học Al-Khwarizmi), thiên văn và y học từ thế giới Hồi giáo đã đặt nền tảng quan trọng cho thời kỳ Phục hưng châu Âu.'
            },
            {
              id: 'land-is-5',
              prompt:
                'Vì sao phần lớn thương nhân cổ đại KHÔNG đi một mạch từ Trung Quốc tới châu Âu mà giao dịch qua nhiều chặng như Tràng An → Đôn Hoàng → Samarkand → Isfahan?',
              options: [
                'Tuyến đường quá dài và hiểm trở, hàng hóa được mua đi bán lại qua nhiều thương nhân trung gian',
                'Vì luật pháp cấm đi quá 10 km mỗi ngày',
                'Vì giữa Trung Á và Ba Tư không có đường bộ',
                'Vì hàng hóa chỉ bán cho một ngôi làng duy nhất'
              ],
              correctIndex: 0,
              fact: 'Con đường tơ lụa vận hành như một "cuộc chạy tiếp sức" khổng lồ: hàng hóa đổi chủ qua nhiều trạm thương mại, nên giá lụa khi tới Địa Trung Hải tăng gấp nhiều lần.'
            },
            {
              id: 'land-is-6',
              prompt:
                'Một trong "Tứ đại phát minh" của Trung Hoa cổ đại đã theo Con đường tơ lụa truyền sang Tây Á và châu Âu, làm thay đổi hoàn toàn kỹ thuật quân sự thế giới là gì?',
              options: ['Thuốc súng', 'Bóng đèn sợi đốt', 'Tàu ngầm hạt nhân', 'Ra-đa sóng ngắn'],
              correctIndex: 0,
              fact: 'Thuốc súng truyền qua Trung Á và thế giới Ba Tư – Ả Rập tới châu Âu vào thời Trung cổ, làm thay đổi sâu sắc lịch sử chiến tranh và thành lũy.'
            }
          ]
        },
        {
          id: 'constantinople',
          name: 'Constantinople',
          region: 'Cửa ngõ nối liền Á – Âu',
          x: 17.5,
          y: 24.5,
          labelPos: 'bottom',
          waypoints: [
            [39.5, 36.5],
            [35.5, 35.2],
            [32.0, 31.2],
            [27.5, 29.5],
            [22.5, 28.0],
            [17.5, 24.5]
          ],
          obstacleAt: 0.54,
          obstacle: {
            type: 'fire',
            name: 'Hỏa hoạn biên ải',
            badge: 'Chướng ngại 5/5',
            narrative:
              'Lửa cháy bùng lên dữ dội cùng khói bụi mù mịt trên tuyến biên ải cuối cùng trước cổng thành Constantinople!',
            clearText: 'Ngọn lửa đã tắt dần! Cổng thành Constantinople mở rộng chào đón đoàn buôn.',
            failText: 'Đoàn ngựa vội vã thoát khỏi biển lửa và đánh rơi kiện hàng cuối!'
          },
          questions: [
            {
              id: 'land-cp-1',
              prompt:
                'Vì sao Constantinople (nay là Istanbul) được coi là đích đến chiến lược bậc nhất của Con đường tơ lụa?',
              options: [
                'Nằm ngay eo biển nối liền hai châu lục Á – Âu, kiểm soát giao thương Đông – Tây',
                'Là nơi duy nhất trên thế giới trồng được dâu nuôi tằm',
                'Nằm ở cực Bắc châu Âu gần Bắc Băng Dương',
                'Là hòn đảo tách biệt hoàn toàn với đất liền'
              ],
              correctIndex: 0,
              fact: 'Constantinople tọa lạc bên eo biển Bosphorus, là trung tâm phồn hoa nhất nối liền châu Á và châu Âu suốt hơn 1.000 năm.'
            },
            {
              id: 'land-cp-2',
              prompt:
                'Sự kiện Đế quốc Ottoman kiểm soát Constantinople năm 1453 và đánh thuế cao tuyến đường bộ đã gián tiếp thúc đẩy điều gì ở châu Âu?',
              options: [
                'Các cuộc phát kiến địa lý tìm đường biển mới sang phương Đông',
                'Châu Âu ngừng hoàn toàn việc buôn bán với bên ngoài',
                'Xây dựng đường sắt xuyên sa mạc ngay lập tức',
                'Đóng cửa tất cả các hải cảng ở Tây Âu'
              ],
              correctIndex: 0,
              fact: 'Khi tuyến đường bộ qua Constantinople bị kiểm soát chặt, các nước Tây Âu đã ráo riết tìm đường biển mới sang Ấn Độ và Trung Hoa, mở ra kỷ nguyên Đại phát kiến địa lý.'
            },
            {
              id: 'land-cp-3',
              prompt:
                'Nhà thám hiểm người Ý nổi tiếng nào vào thế kỷ XIII đã đi dọc Con đường tơ lụa đến Trung Hoa và viết cuốn sách kể lại cho người châu Âu biết về sự giàu có của phương Đông?',
              options: ['Marco Polo', 'Ferdinand Magellan', 'Vasco da Gama', 'James Cook'],
              correctIndex: 0,
              fact: 'Cuốn du ký của Marco Polo sau hành trình 24 năm tới phương Đông đã truyền cảm hứng mạnh mẽ cho nhiều thế hệ nhà thám hiểm châu Âu.'
            },
            {
              id: 'land-cp-4',
              prompt:
                'Constantinople từng là kinh đô huy hoàng của đế chế nào suốt thời Trung cổ (nổi tiếng với công trình Hagia Sophia)?',
              options: [
                'Đế quốc Byzantine (Đông La Mã)',
                'Đế quốc Inca',
                'Đế quốc Mali',
                'Đế quốc Aztec'
              ],
              correctIndex: 0,
              fact: 'Dưới thời Byzantine, Constantinople là đầu mối nhập khẩu tơ lụa lớn nhất châu Âu và thậm chí còn phát triển ngành dệt lụa hoàng gia nổi tiếng.'
            },
            {
              id: 'land-cp-5',
              prompt:
                'Bên cạnh những lợi ích to lớn về kinh tế và văn hóa, Con đường tơ lụa thế kỷ XIV còn vô tình góp phần làm lây lan thảm họa nào từ châu Á sang châu Âu?',
              options: [
                'Đại dịch Cái chết Đen (dịch hạch)',
                'Núi lửa phun trào đồng loạt',
                'Sóng thần xuyên sa mạc',
                'Băng hà toàn cầu'
              ],
              correctIndex: 0,
              fact: 'Tuyến giao thương liên lục địa đông đúc cũng khiến vi khuẩn dịch hạch theo đoàn buôn và tàu biển lan nhanh sang châu Âu vào giữa thế kỷ XIV.'
            },
            {
              id: 'land-cp-6',
              prompt:
                'Tên gọi hiện nay của thành phố lịch sử Constantinople thuộc nước Thổ Nhĩ Kỳ là gì?',
              options: ['Istanbul', 'Athens', 'Cairo', 'Rome'],
              correctIndex: 0,
              fact: 'Istanbul ngày nay vẫn là đô thị duy nhất trên thế giới trải dài trên cả hai lục địa châu Á và châu Âu, tiếp nối di sản hàng nghìn năm của Constantinople.'
            }
          ]
        }
      ]
    },

    sea: {
      id: 'sea',
      name: 'Con đường biển',
      shortName: 'Đường biển',
      vehicleName: 'Thuyền buồm thương mại',
      vehicleIcon: '⛵',
      color: '#1c5d7d',
      glowColor: 'rgba(28, 93, 125, 0.48)',
      accentColor: '#38a3d1',
      startPoint: {
        id: 'tuyen-chau',
        name: 'Tuyền Châu',
        subtitle: 'Điểm xuất phát',
        x: 90.0,
        y: 49.0,
        description:
          'Thương cảng viễn dương sầm uất bậc nhất thời Tống – Nguyên, nơi khởi hành của hàng trăm thuyền buồm chở tơ lụa và gốm sứ ra Ấn Độ Dương.'
      },
      summary:
        'Giương buồm ra khơi từ cảng Tuyền Châu, vượt Eo biển Malacca, băng qua Ấn Độ Dương tới Calicut, qua Alexandria, Athens và cập bến Constantinople.',
      checkpoints: [
        {
          id: 'malacca',
          name: 'Eo biển Malacca',
          region: 'Yết hầu hàng hải Đông Nam Á',
          x: 76.2,
          y: 81.8,
          labelPos: 'top',
          waypoints: [
            [90.0, 49.0],
            [89.0, 58.0],
            [86.5, 65.5],
            [84.0, 67.5],
            [83.8, 74.5],
            [80.5, 81.2],
            [76.2, 81.8]
          ],
          obstacleAt: 0.62,
          obstacle: {
            type: 'pirates',
            name: 'Cướp biển Malacca',
            badge: 'Chướng ngại 1/5',
            narrative:
              'Báo động! Tàu cướp biển treo cờ đen bất ngờ xuất hiện áp sát mũi tàu khi thuyền tiến gần Eo biển Malacca!',
            clearText: 'Chiến thuật khôn ngoan! Tàu cướp biển phải quay đầu rút lui vào màn sương.',
            failText: 'Con tàu chao đảo khi né đòn tấn công khiến một kiện hàng rơi tõm xuống biển!'
          },
          questions: [
            {
              id: 'sea-ml-1',
              prompt:
                'Eo biển Malacca giữ vị trí chiến lược đặc biệt nào trên Con đường tơ lụa trên biển?',
              options: [
                'Là tuyến hàng hải ngắn nhất nối Biển Đông với Ấn Độ Dương',
                'Là con sông chảy xuyên qua trung tâm châu Âu',
                'Là hồ nước ngọt lớn nhất vùng Trung Á',
                'Là eo biển nối Địa Trung Hải với Đại Tây Dương'
              ],
              correctIndex: 0,
              fact: 'Eo biển Malacca là "yết hầu" hàng hải trọng yếu của Đông Nam Á, nơi hầu hết tàu buôn giữa Trung Hoa, Đông Nam Á, Ấn Độ và Tây Á đều phải đi qua.'
            },
            {
              id: 'sea-ml-2',
              prompt:
                'Bên cạnh tơ lụa, mặt hàng thủ công tinh xảo nào của Trung Hoa được vận chuyển cực nhiều bằng đường biển (nhờ tàu chứa được hàng nặng và dễ vỡ)?',
              options: [
                'Gốm sứ (nên còn được gọi là "Con đường gốm sứ")',
                'Ô tô và tàu hỏa',
                'Lúa mì đông lạnh',
                'Than đá công nghiệp'
              ],
              correctIndex: 0,
              fact: 'Thuyền buồm có sức chở lớn và êm hơn xe ngựa trên địa hình gồ ghề, giúp gốm sứ Trung Hoa xuất khẩu ồ ạt sang Đông Nam Á, Ấn Độ, Trung Đông và châu Âu.'
            },
            {
              id: 'sea-ml-3',
              prompt:
                'Thương cảng Tuyền Châu (điểm xuất phát trên bản đồ) từng phát triển cực thịnh vào triều đại nào của Trung Quốc?',
              options: ['Thời Tống – Nguyên', 'Thời nhà Hạ', 'Thời Xuân Thu', 'Thời nhà Tần'],
              correctIndex: 0,
              fact: 'Thời Tống – Nguyên, cảng Tuyền Châu (người Ả Rập gọi là Zaytun) là một trong những hải cảng quốc tế lớn nhất thế giới, được UNESCO công nhận là Di sản Thế giới.'
            },
            {
              id: 'sea-ml-4',
              prompt:
                'Trong khu vực Đông Nam Á trên tuyến hải trình đi qua Biển Đông, các thương cảng cổ nào của Việt Nam từng tham gia tích cực vào mạng lưới Con đường tơ lụa trên biển?',
              options: [
                'Óc Eo, Hội An (Lâm Ấp Phố) và Vân Đồn',
                'Sa Pa và Đà Lạt',
                'Điện Biên Phủ và Sơn La',
                'Buôn Ma Thuột và Pleiku'
              ],
              correctIndex: 0,
              fact: 'Vị trí mặt tiền Biển Đông giúp các thương cảng cổ Việt Nam như Óc Eo, Vân Đồn, Hội An trở thành điểm dừng chân, trao đổi gốm sứ, trầm hương và tơ lụa sầm uất.'
            },
            {
              id: 'sea-ml-5',
              prompt:
                'Đô đốc nhà Minh nổi tiếng nào đầu thế kỷ XV đã chỉ huy 7 chuyến viễn du khổng lồ đi qua Biển Đông, Eo biển Malacca tới Ấn Độ Dương và Đông Phi?',
              options: ['Trịnh Hòa', 'Trương Khiên', 'Nhạc Phi', 'Khổng Minh'],
              correctIndex: 0,
              fact: 'Hạm đội "Bảo thuyền" của Trịnh Hòa (1405–1433) với hàng trăm chiến thuyền lớn đã đánh dấu đỉnh cao của kỹ thuật đóng tàu và hàng hải trên Con đường tơ lụa trên biển.'
            },
            {
              id: 'sea-ml-6',
              prompt:
                'Vương quốc hàng hải cổ đại nào ở Đông Nam Á (từ thế kỷ VII–XIII) từng kiểm soát chặt chẽ Eo biển Malacca và giàu lên nhờ thuế thương mại biển?',
              options: [
                'Vương quốc Srivijaya (Thất Lợi Phật Thệ)',
                'Đế quốc La Mã',
                'Vương quốc Phổ',
                'Đế quốc Nga'
              ],
              correctIndex: 0,
              fact: 'Srivijaya (trung tâm ở Sumatra) kiểm soát cả eo biển Malacca lẫn eo biển Sunda, vừa là trung tâm thương mại biển vừa là trung tâm Phật học lớn của châu Á.'
            }
          ]
        },
        {
          id: 'calicut',
          name: 'Calicut',
          region: 'Thương cảng gia vị Ấn Độ',
          x: 58.0,
          y: 77.2,
          labelPos: 'top',
          waypoints: [
            [76.2, 81.8],
            [72.8, 78.8],
            [68.0, 82.0],
            [62.5, 84.5],
            [59.5, 79.0],
            [58.0, 77.2]
          ],
          obstacleAt: 0.54,
          obstacle: {
            type: 'waves',
            name: 'Sóng biển dữ dội',
            badge: 'Chướng ngại 2/5',
            narrative:
              'Bão Ấn Độ Dương ập tới! Những con sóng khổng lồ tung bọt trắng xóa đe dọa nhấn chìm con tàu trước khi đến Calicut!',
            clearText: 'Sóng yên biển lặng! Cánh buồm căng gió đưa tàu cập cảng Calicut an toàn.',
            failText: 'Một con sóng dữ đánh mạnh qua mạn tàu, cuốn trôi một kiện hàng xuống đại dương!'
          },
          questions: [
            {
              id: 'sea-cl-1',
              prompt:
                'Yếu tố tự nhiên nào đóng vai trò quyết định giúp các tàu buồm cổ vượt Ấn Độ Dương đi và về đúng mùa giữa Trung Hoa – Ấn Độ – Tây Á?',
              options: [
                'Hệ thống gió mùa (Monsoon) đổi chiều theo mùa',
                'Băng trôi từ Nam Cực',
                'Các dòng sông ngầm dưới đáy biển',
                'Động đất dưới đại dương'
              ],
              correctIndex: 0,
              fact: 'Thủy thủ cổ đại nắm vững quy luật gió mùa Đông Bắc và Tây Nam trên Ấn Độ Dương để giương buồm đi sang Tây rồi quay về Đông một cách thuận lợi.'
            },
            {
              id: 'sea-cl-2',
              prompt:
                'Thương cảng Calicut (Ấn Độ) trên Con đường tơ lụa trên biển nổi tiếng toàn cầu nhờ giao thương mặt hàng chủ lực nào?',
              options: [
                'Gia vị quý (hồ tiêu, quế, gừng, bạch đậu khấu) và vải bông',
                'Lông thú vùng Bắc Cực',
                'Đồng hồ cơ học Thụy Sĩ',
                'Gỗ tuyết tùng châu Mỹ'
              ],
              correctIndex: 0,
              fact: 'Calicut bên bờ Malabar được mệnh danh là "Thành phố gia vị", thu hút thuyền buôn Trung Hoa, Ả Rập và sau này là châu Âu.'
            },
            {
              id: 'sea-cl-3',
              prompt:
                'Vì mặt hàng nào có giá trị ngang vàng ở châu Âu mà Con đường tơ lụa trên biển còn được mệnh danh là "Con đường gia vị"?',
              options: [
                'Hồ tiêu, đinh hương, nhục đậu khấu và quế',
                'Muối ăn công nghiệp',
                'Đường củ cải châu Âu',
                'Bột mì nghiền sẵn'
              ],
              correctIndex: 0,
              fact: 'Gia vị phương Đông vừa giúp bảo quản, tăng hương vị thực phẩm, vừa được dùng làm dược liệu quý nên được giới quý tộc châu Âu săn đón ráo riết.'
            },
            {
              id: 'sea-cl-4',
              prompt:
                'Nhà hàng hải người Bồ Đào Nha nào năm 1498 đã vòng qua mũi Hảo Vọng (châu Phi) để cập bến chính thương cảng Calicut (Ấn Độ)?',
              options: ['Vasco da Gama', 'Christopher Columbus', 'Marco Polo', 'Amerigo Vespucci'],
              correctIndex: 0,
              fact: 'Chuyến hải trình của Vasco da Gama cập cảng Calicut năm 1498 đã mở ra tuyến đường biển trực tiếp nối châu Âu với Ấn Độ Dương.'
            },
            {
              id: 'sea-cl-5',
              prompt:
                'Vì sao các tàu buôn cổ thường phải lưu lại nhiều tháng ở những thương cảng như Malacca hay Calicut trước khi tiếp tục hải trình?',
              options: [
                'Chờ mùa gió mùa đổi chiều thuận lợi cho hướng đi tiếp theo',
                'Vì biển Ấn Độ Dương đóng băng 6 tháng mỗi năm',
                'Vì cảng chỉ mở cửa một ngày trong năm',
                'Chờ tàu chạy bằng động cơ hơi nước tới kéo'
              ],
              correctIndex: 0,
              fact: 'Chính thời gian chờ gió mùa đã tạo nên các khu phố thương nhân đa quốc tịch tại Calicut và Malacca, thúc đẩy giao lưu ngôn ngữ, tôn giáo và ẩm thực mạnh mẽ.'
            },
            {
              id: 'sea-cl-6',
              prompt:
                'Tôn giáo lớn nào đã theo chân các thương nhân Ả Rập và Ấn Độ truyền bá sâu rộng vào khu vực Đông Nam Á hải đảo dọc Con đường tơ lụa trên biển?',
              options: ['Hồi giáo (Islam)', 'Thần đạo Nhật Bản', 'Đạo Sikh', 'Đạo Do Thái cổ'],
              correctIndex: 0,
              fact: 'Hồi giáo lan tỏa hòa bình qua con đường thương mại hàng hải từ Ấn Độ tới Sumatra, Malacca, Java và nhiều vùng ven biển Đông Nam Á.'
            }
          ]
        },
        {
          id: 'alexandria',
          name: 'Alexandria',
          region: 'Hải cảng huyền thoại Ai Cập',
          x: 30.5,
          y: 73.2,
          labelPos: 'top',
          waypoints: [
            [58.0, 77.2],
            [50.0, 75.5],
            [42.5, 72.5],
            [36.0, 71.0],
            [30.5, 73.2]
          ],
          obstacleAt: 0.54,
          obstacle: {
            type: 'whirlpool',
            name: 'Xoáy nước & Đá ngầm',
            badge: 'Chướng ngại 3/5',
            narrative:
              'Cảnh giác! Dòng nước xiết tạo thành xoáy nước lớn cạnh bãi đá ngầm trên Biển Ả Rập hướng tới Alexandria!',
            clearText: 'Thuyền trưởng bẻ lái chuẩn xác! Xoáy nước tan biến phía sau đuôi tàu.',
            failText: 'Con tàu va nhẹ vào rìa đá ngầm, làm rơi một kiện hàng xuống biển sâu!'
          },
          questions: [
            {
              id: 'sea-al-1',
              prompt:
                'Phát minh nào của người Trung Quốc đã giúp thủy thủ xác định phương hướng chính xác khi đi biển xa bờ trong thời tiết mù sương?',
              options: [
                'La bàn từ tính (Kim chỉ nam)',
                'Kính hiển vi quang học',
                'Định vị vệ tinh GPS',
                'Động cơ diesel'
              ],
              correctIndex: 0,
              fact: 'La bàn từ tính được sử dụng rộng rãi trên tàu biển từ thời Tống, sau đó truyền sang Ả Rập và châu Âu, tạo bước ngoặt cho ngành hàng hải thế giới.'
            },
            {
              id: 'sea-al-2',
              prompt:
                'Hải cảng Alexandria (Ai Cập) có vai trò gì trong mạng lưới Con đường tơ lụa trên biển?',
              options: [
                'Đầu mối trung chuyển hàng hóa từ Ấn Độ Dương – Biển Đỏ sang Địa Trung Hải và châu Âu',
                'Điểm khởi hành duy nhất của các đoàn lạc đà vượt sa mạc Gobi',
                'Cảng cá nhỏ không có thương nhân nước ngoài',
                'Trung tâm luyện thép hiện đại của châu Phi'
              ],
              correctIndex: 0,
              fact: 'Alexandria là cửa ngõ hàng hải tối quan trọng nối dòng hàng hóa từ Ấn Độ Dương qua Biển Đỏ vào Địa Trung Hải để phân phối khắp châu Âu.'
            },
            {
              id: 'sea-al-3',
              prompt:
                'Công trình kỳ quan thế giới cổ đại nổi tiếng nào tại cảng Alexandria giúp dẫn đường cho tàu buôn ra vào an toàn vào ban đêm?',
              options: [
                'Ngọn hải đăng Alexandria (đảo Pharos)',
                'Vườn treo Babylon',
                'Tượng thần Mặt Trời Rhodes',
                'Vạn Lý Trường Thành'
              ],
              correctIndex: 0,
              fact: 'Hải đăng Alexandria cao hơn 100 mét với hệ thống gương phản chiếu ánh lửa giúp tàu thuyền ngoài khơi nhận diện cảng từ khoảng cách hàng chục kilômét.'
            },
            {
              id: 'sea-al-4',
              prompt:
                'Vùng biển hẹp nào nằm giữa bán đảo Ả Rập và Đông Bắc châu Phi giúp tàu buôn từ Ấn Độ Dương tiến sâu tới khu vực Ai Cập?',
              options: ['Biển Đỏ', 'Biển Baltic', 'Biển Bắc', 'Biển Nhật Bản'],
              correctIndex: 0,
              fact: 'Biển Đỏ là tuyến đường thủy huyết mạch nối Ấn Độ Dương tiến sát tới sông Nile và Địa Trung Hải (sau này là nơi đào Kênh đào Suez).'
            },
            {
              id: 'sea-al-5',
              prompt:
                'Loại buồm hình tam giác đặc trưng do thủy thủ Ả Rập phổ biến trên Ấn Độ Dương và Biển Đỏ (giúp tàu chạy ngược gió tốt hơn) được gọi là gì?',
              options: [
                'Buồm tam giác Lateen (trên thuyền Dhow)',
                'Cánh quạt tuabin gió',
                'Buồm làm bằng tấm thép',
                'Động cơ phản lực nước'
              ],
              correctIndex: 0,
              fact: 'Kỹ thuật đóng thuyền Dhow với cánh buồm tam giác Lateen của người Ả Rập đã góp phần lớn vào sự phát triển của kỹ thuật đóng tàu châu Âu sau này.'
            },
            {
              id: 'sea-al-6',
              prompt:
                'Mặt hàng quý nào từ vùng Đông Phi và bán đảo Ả Rập thường được đưa vào trao đổi cùng hàng phương Đông tại khu vực Biển Đỏ – Alexandria?',
              options: [
                'Ngà voi, nhũ hương (trầm hương Ả Rập), mộc dược và vàng',
                'Trà xanh Nhật Bản',
                'Lụa tơ tằm Giang Nam',
                'Gốm sứ Cảnh Đức Trấn'
              ],
              correctIndex: 0,
              fact: 'Mạng lưới hải thương Ấn Độ Dương kết nối ba châu lục Á – Phi – Âu: châu Phi cung cấp vàng, ngà voi; Ả Rập có nhũ hương, ngựa; châu Á có tơ lụa, gốm sứ và gia vị.'
            }
          ]
        },
        {
          id: 'athens',
          name: 'Athens',
          region: 'Cửa ngõ Địa Trung Hải',
          x: 20.8,
          y: 44.0,
          labelPos: 'right',
          waypoints: [
            [30.5, 73.2],
            [28.0, 65.0],
            [24.8, 55.0],
            [22.2, 48.0],
            [20.8, 44.0]
          ],
          obstacleAt: 0.52,
          obstacle: {
            type: 'fog',
            name: 'Sương mù dày đặc',
            badge: 'Chướng ngại 4/5',
            narrative:
              'Màn sương mù trắng xóa phủ kín vùng biển từ Biển Đỏ lên Địa Trung Hải khiến thủy thủ khó nhận ra hướng tới Athens!',
            clearText: 'La bàn chỉ hướng chuẩn xác! Sương mù tan dần hiện ra bờ biển Athens rực nắng.',
            failText: 'Tàu phải bẻ lái gấp trong màn sương khiến một kiện hàng rơi xuống sóng biển!'
          },
          questions: [
            {
              id: 'sea-at-1',
              prompt:
                'Thành phố cổ Athens nằm ở quốc gia nào và thuộc vùng biển giao thương nhộn nhịp nào của châu Âu?',
              options: [
                'Hy Lạp — vùng biển Địa Trung Hải (biển Aegean)',
                'Thụy Điển — biển Baltic',
                'Bồ Đào Nha — Bắc Băng Dương',
                'Nhật Bản — Thái Bình Dương'
              ],
              correctIndex: 0,
              fact: 'Athens và cảng Piraeus của Hy Lạp là một trong những trung tâm hàng hải và văn hóa cổ kính nhất khu vực Đông Địa Trung Hải.'
            },
            {
              id: 'sea-at-2',
              prompt:
                'Những mặt hàng đặc trưng nào của vùng Hy Lạp – Địa Trung Hải thường được trao đổi lại với tơ lụa và gia vị phương Đông?',
              options: [
                'Dầu ô-liu, rượu vang, đồ thủy tinh, bạc và đồ đồng nghệ thuật',
                'Trà Ô Long và gốm men xanh',
                'Ngà voi Nam Phi và hồ tiêu Ấn Độ',
                'Cao su và cà phê Nam Mỹ'
              ],
              correctIndex: 0,
              fact: 'Dầu ô-liu, rượu vang và đồ thủ công Địa Trung Hải là nguồn hàng trao đổi giá trị giúp cán cân thương mại Đông – Tây vận hành suốt hàng thế kỷ.'
            },
            {
              id: 'sea-at-3',
              prompt:
                'Vùng biển nào nối liền khu vực Ai Cập (Alexandria) với Hy Lạp (Athens) và các hải cảng châu Âu?',
              options: ['Biển Địa Trung Hải', 'Biển Caspi', 'Biển Bering', 'Vịnh Hudson'],
              correctIndex: 0,
              fact: 'Địa Trung Hải được ví như "hồ giao thương" của phương Tây cổ – trung đại, nơi hàng hóa phương Đông tỏa đi khắp châu Âu.'
            },
            {
              id: 'sea-at-4',
              prompt:
                'Trên hải trình qua khu vực Địa Trung Hải cổ đại, kỹ năng nào giúp các thủy thủ định vị tàu vào ban đêm trước khi có thiết bị hiện đại?',
              options: [
                'Quan sát vị trí các chòm sao kết hợp hải đồ và la bàn',
                'Dùng sóng vệ tinh và ra-đa hồng ngoại',
                'Bơi xuống đáy biển đo nhiệt độ',
                'Nghe đài phát thanh dự báo thời tiết'
              ],
              correctIndex: 0,
              fact: 'Sự kết hợp giữa thiên văn hàng hải (như thước đo độ cao sao Astrolabe của Ả Rập – Hy Lạp) với la bàn Trung Hoa đã giúp tàu vượt biển xa an toàn.'
            },
            {
              id: 'sea-at-5',
              prompt:
                'Nhờ giao lưu trên Con đường tơ lụa nối liền phương Đông với thế giới Địa Trung Hải (Hy Lạp – La Mã), nghệ thuật điêu khắc Phật giáo ở Ấn Độ và Trung Á đã có sự pha trộn độc đáo nào?',
              options: [
                'Nghệ thuật Gandhara kết hợp phong cách tạo hình Hy Lạp cổ đại với hình tượng Đức Phật',
                'Tất cả tượng Phật đều được đúc bằng băng tuyết',
                'Không có bất kỳ sự giao lưu nghệ thuật nào giữa Đông và Tây',
                'Các đền chùa ở châu Á đều đổi sang xây bằng kính cường lực'
              ],
              correctIndex: 0,
              fact: 'Phong cách nghệ thuật Gandhara là minh chứng tuyệt đẹp cho sự giao thoa văn hóa Hy Lạp – Ấn Độ – Trung Hoa dọc Con đường tơ lụa.'
            },
            {
              id: 'sea-at-6',
              prompt:
                'Những thành bang thương mại nào ở khu vực Địa Trung Hải (gần tuyến Athens – Constantinople) đã trở nên giàu có nhờ phân phối hàng phương Đông vào châu Âu?',
              options: ['Venice và Genoa', 'Oslo và Stockholm', 'Dublin và Belfast', 'Reykjavik và Helsinki'],
              correctIndex: 0,
              fact: 'Sự thịnh vượng của Venice và Genoa từ thương mại Địa Trung Hải đã cung cấp nguồn lực tài chính dồi dào cho phong trào Văn hóa Phục hưng châu Âu.'
            }
          ]
        },
        {
          id: 'constantinople',
          name: 'Constantinople',
          region: 'Cửa ngõ nối liền Á – Âu',
          x: 17.5,
          y: 24.5,
          labelPos: 'bottom',
          waypoints: [
            [20.8, 44.0],
            [21.2, 40.2],
            [16.5, 36.8],
            [12.0, 33.8],
            [10.5, 27.5],
            [14.5, 25.2],
            [17.5, 24.5]
          ],
          obstacleAt: 0.5,
          obstacle: {
            type: 'storm',
            name: 'Giông bão Địa Trung Hải',
            badge: 'Chướng ngại 5/5',
            narrative:
              'Sấm sét gầm vang và gió xoáy nổi lên dữ dội trên biển Aegean! Chướng ngại cuối cùng trước bến cảng Constantinople!',
            clearText: 'Mây giông tan biến, ánh nắng rực rỡ chiếu sáng bến cảng Constantinople!',
            failText: 'Gió giật mạnh làm đứt dây chằng, một kiện hàng rơi xuống làn nước!'
          },
          questions: [
            {
              id: 'sea-cp-1',
              prompt:
                'Ý nghĩa lịch sử to lớn nhất của mạng lưới Con đường tơ lụa (cả đường bộ và đường biển) đối với nhân loại là gì?',
              options: [
                'Thúc đẩy giao thương, giao lưu văn hóa, tôn giáo và khoa học kỹ thuật giữa các nền văn minh Á – Phi – Âu',
                'Chỉ phục vụ duy nhất việc vận chuyển quân đội',
                'Làm cô lập hoàn toàn các quốc gia phương Đông và phương Tây',
                'Chỉ tồn tại trong vòng 10 năm rồi biến mất'
              ],
              correctIndex: 0,
              fact: 'Con đường tơ lụa không chỉ trao đổi hàng hóa mà còn là nhịp cầu nối liền tri thức, nghệ thuật, ngôn ngữ, ẩm thực và tôn giáo giữa các châu lục.'
            },
            {
              id: 'sea-cp-2',
              prompt:
                'So với đường bộ, ưu thế nổi bật của Con đường tơ lụa trên biển là gì?',
              options: [
                'Chở được khối lượng hàng hóa lớn, nặng và dễ vỡ (như gốm sứ, gia vị) với chi phí thấp hơn',
                'Không bao giờ chịu ảnh hưởng của thời tiết hay bão tố',
                'Không cần sử dụng bất kỳ phương tiện vận chuyển nào',
                'Chỉ đi qua các vùng sa mạc khô cằn'
              ],
              correctIndex: 0,
              fact: 'Một chiếc thuyền buồm cổ có thể chở lượng hàng tương đương hàng trăm con ngựa hay lạc đà, giúp hàng hóa lưu thông mạnh mẽ khắp Ấn Độ Dương và Địa Trung Hải.'
            },
            {
              id: 'sea-cp-3',
              prompt:
                'Thiết kế kỹ thuật tiên tiến nào trên thuyền buồm cổ Trung Hoa giúp con tàu khó bị chìm ngay cả khi một phần thân tàu bị va đá ngầm?',
              options: [
                'Hệ thống khoang kín nước tách biệt trong thân tàu',
                'Động cơ phản lực dưới đáy tàu',
                'Thân tàu đúc hoàn toàn bằng nhựa tổng hợp',
                'Bánh xe gắn hai bên mạn tàu'
              ],
              correctIndex: 0,
              fact: 'Phát minh khoang kín nước từ thời Tống giúp thuyền viễn dương an toàn vượt đại dương, sau này được ngành đóng tàu phương Tây học hỏi và ứng dụng rộng rãi.'
            },
            {
              id: 'sea-cp-4',
              prompt:
                'Từ thế kỷ XI–XV, vì sao vai trò của Con đường tơ lụa trên biển ngày càng lấn át tuyến đường bộ?',
              options: [
                'Kỹ thuật đóng tàu và la bàn tiến bộ, đồng thời tuyến đường bộ thường bị chiến tranh và thuế quan chia cắt',
                'Vì toàn bộ sa mạc Trung Á biến thành đại dương',
                'Vì loài ngựa và lạc đà tuyệt chủng hoàn toàn',
                'Vì châu Âu không còn nhu cầu mua lụa và gia vị'
              ],
              correctIndex: 0,
              fact: 'Sự tiến bộ của kỹ thuật hàng hải cùng tình hình bất ổn chính trị trên lục địa Á – Âu đã khiến thương mại đường biển bùng nổ mạnh mẽ.'
            },
            {
              id: 'sea-cp-5',
              prompt:
                'Tàu buồm đi từ Địa Trung Hải (Athens) lên Constantinople phải đi qua hai eo biển chiến lược nào nối sang Biển Đen?',
              options: [
                'Eo biển Dardanelles và eo biển Bosphorus',
                'Eo biển Malacca và eo biển Sunda',
                'Eo biển Bering và eo biển Magellan',
                'Kênh đào Panama và vịnh Mexico'
              ],
              correctIndex: 0,
              fact: 'Constantinople án ngữ ngay eo biển Bosphorus — cửa ngõ hàng hải độc đạo nối Địa Trung Hải với Biển Đen và là điểm hội tụ của cả hai nhánh Con đường tơ lụa.'
            },
            {
              id: 'sea-cp-6',
              prompt:
                'Bến cảng tự nhiên cực kỳ an toàn tại Constantinople nơi neo đậu hàng trăm tàu buồm thương mại từ Địa Trung Hải được gọi là gì?',
              options: [
                'Vịnh Sừng Vàng (Golden Horn)',
                'Vịnh Hạ Long',
                'Vịnh Bengal',
                'Vịnh Ba Tư'
              ],
              correctIndex: 0,
              fact: 'Vịnh Sừng Vàng có làn nước êm và từng được bảo vệ bằng sợi xích sắt khổng lồ giăng ngang cửa vịnh, biến Constantinople thành thương cảng bất khả xâm phạm suốt nhiều thế kỷ.'
            }
          ]
        }
      ]
    }
  }
};
