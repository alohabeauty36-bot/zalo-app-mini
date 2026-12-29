import type { IconName } from "../../components/Icon";

/**
 * Bộ chính sách của cửa hàng, theo Luật Thương mại điện tử 122/2025/QH15 và Nghị định 248/2026/NĐ-CP (Điều 4 đến Điều 14),
 * Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, Luật Bảo vệ quyền lợi người tiêu dùng 19/2023/QH15.
 *
 * Các con số dưới đây là cam kết với khách. Cửa hàng làm khác thì sửa ở đây rồi tải lại lên Zalo.
 * Mục ghi "luật" là mức tối đa (hoặc tối thiểu) theo luật, không nới thêm được.
 */
export const CAM_KET = {
  ngayCapNhat: "29/12/2026",
  giaoHang: "2 đến 5 ngày",
  giaoXa: "7 ngày",
  baoLoi: "7 ngày", // hàng lỗi, sai, thiếu: hạn khách báo
  doiY: "3 ngày", // khách đổi ý: hạn khách báo
  hoanTien: "7 ngày làm việc", // luật: tối đa 30 ngày khi khách chấm dứt hợp đồng vì cửa hàng báo sai thông tin
  traLoi: "3 ngày làm việc", // luật: báo đã nhận khiếu nại
  giaiQuyet: "7 ngày làm việc",
  tinUuDai: 2, // số tin ưu đãi nhiều nhất mỗi tháng, khớp với StoreCare::OFFERS_PER_MONTH bên api_products
  luuDon: "3 năm", // luật: tối thiểu 3 năm, hộ kinh doanh và doanh nghiệp siêu nhỏ mới lập 1 năm
};

export type Section = { title: string; items: string[] };
export type Policy = { id: string; icon: IconName; name: string; about: string; sections: Section[] };

/** phone: lấy từ trang quản trị, chưa tải xong thì trống. */
export function policies(phone = ""): Policy[] {
  const c = CAM_KET;
  const email = import.meta.env.VITE_EMAIL;
  const bank = import.meta.env.VITE_CHUYEN_KHOAN !== "0";
  const contact = ["nhắn tin qua Zalo OA của cửa hàng (Tài khoản, mục Nhắn tin với cửa hàng)", phone && `gọi ${phone}`, email && `gửi email tới ${email}`].filter(Boolean).join(", hoặc ");
  return [
    {
      id: "bao-mat",
      icon: "user",
      name: "Bảo mật dữ liệu cá nhân",
      about: "Lấy thông tin gì, để làm gì, giữ bao lâu",
      sections: [
        {
          title: "Thông tin nào, dùng để làm gì",
          items: [
            "Số điện thoại: để người giao hàng gọi khi giao, để cửa hàng báo tình trạng đơn, liên hệ khi đơn có vấn đề, cảm ơn và hỏi thăm sau khi mua. Bạn tự gõ, ứng dụng không lấy số từ Zalo.",
            "Địa chỉ nhận hàng: để giao hàng và tính phí giao theo tỉnh thành.",
            "Vị trí: ứng dụng không xin quyền vị trí và không theo dõi bạn đang ở đâu. Tỉnh thành, xã phường là do bạn tự chọn.",
            "Tên người nhận và ghi chú: để giao đúng người, đúng yêu cầu. Nếu bạn cho phép, tên Zalo được dùng để điền sẵn.",
            "Mã tài khoản Zalo trong ứng dụng này: để biết đơn nào của bạn, tính điểm và ưu đãi. Ứng dụng chỉ nhận khi bạn bấm Quan tâm Zalo OA hoặc Đặt hàng.",
            "Nội dung đơn hàng và tình trạng thanh toán: để xử lý đơn, đổi trả, hoàn tiền, và làm chứng từ theo luật.",
            "Mã giới thiệu: nếu bạn mở ứng dụng từ link của bạn bè, mã trong link được lưu trên điện thoại và gửi kèm đơn đầu tiên để cộng điểm cho hai bên. Người giới thiệu chỉ thấy số lượng bạn bè đã mua, không thấy tên hay đơn của bạn.",
            "Đánh giá sản phẩm: số sao và bình luận bạn tự viết sau khi nhận hàng, hiện công khai cho người xem sản phẩm. Tên người nhận được che bớt, ví dụ L***n, và bạn có thể chọn ẩn hẳn.",
            `Tin ưu đãi, chỉ khi bạn tích đồng ý lúc đặt hàng hoặc bật ở Tài khoản: cửa hàng dùng tên, số điện thoại và lịch sử mua để nhắn tặng voucher, báo khuyến mãi qua Zalo, tối đa ${c.tinUuDai} tin mỗi tháng. Không đồng ý vẫn mua hàng bình thường.`,
            "Địa chỉ IP và nhật ký truy cập: để chống phá hoại và sửa lỗi.",
          ],
        },
        {
          title: "Phạm vi sử dụng",
          items: [
            "Cửa hàng chỉ dùng thông tin cho các việc ở trên. Muốn dùng cho việc khác, cửa hàng hỏi và chờ bạn đồng ý trước.",
            "Bạn xem hàng mà không cần cung cấp thông tin gì. Không cung cấp số điện thoại hoặc địa chỉ thì cửa hàng không giao hàng được.",
            "Giỏ hàng, sản phẩm yêu thích và thông tin nhận hàng lưu sẵn chỉ nằm trên điện thoại của bạn.",
          ],
        },
        {
          title: "Giữ trong bao lâu",
          items: [
            `Đơn hàng và thông tin người nhận: ${c.luuDon} kể từ ngày đặt, vì luật buộc cửa hàng giữ dữ liệu giao dịch. Chứng từ kế toán, thuế giữ theo thời hạn của luật kế toán, thuế.`,
            "Địa chỉ IP trong nhật ký truy cập: khoảng 7 ngày.",
            "Đánh giá sản phẩm: tới khi bạn yêu cầu xóa.",
            "Lựa chọn nhận tin ưu đãi, ngày cửa hàng nhắn tin và voucher đã tặng: tới khi bạn yêu cầu xóa.",
            "Thông tin lưu trên điện thoại: tới khi bạn xóa ở Tài khoản, mục Thông tin nhận hàng.",
          ],
        },
        {
          title: "Ai được xem",
          items: [
            "Nhân viên cửa hàng xử lý đơn.",
            "Đơn vị giao hàng: chỉ nhận tên, số điện thoại, địa chỉ, ghi chú giao hàng và số tiền cần thu.",
            "Zalo: nhận mã đơn, sản phẩm và số tiền khi bạn xác nhận thanh toán. Khi cửa hàng nhắn tình trạng đơn qua Zalo, Zalo nhận thêm số điện thoại, tên người nhận, cách trả tiền và mã vận đơn để gửi tin. Khi cửa hàng nhắn cảm ơn hoặc tin ưu đãi, Zalo nhận số điện thoại và nội dung tin.",
            ...(bank ? ["Ngân hàng và đơn vị báo tiền về của cửa hàng: có thông tin giao dịch khi bạn chuyển khoản."] : []),
            "Đơn vị cho thuê máy chủ, phần mềm: lưu trữ thay cửa hàng, không được dùng vào việc khác.",
            "Cơ quan nhà nước có thẩm quyền, khi có yêu cầu theo luật.",
            "Cửa hàng không bán thông tin của bạn.",
          ],
        },
        {
          title: "Bảo vệ thông tin",
          items: [
            "Tên, số điện thoại, địa chỉ được mã hóa khi lưu trên máy chủ. Đường truyền giữa ứng dụng và máy chủ cũng được mã hóa.",
            "Chỉ người được cửa hàng cấp tài khoản mới xem được đơn.",
            "Nếu lộ dữ liệu có thể gây hại cho bạn, cửa hàng báo cơ quan chức năng theo thời hạn của luật và báo cho bạn.",
          ],
        },
        {
          title: "Quyền của bạn",
          items: [
            "Bạn được biết, xem, sửa, xóa thông tin, rút lại đồng ý, hạn chế hoặc phản đối việc sử dụng, khiếu nại và yêu cầu bồi thường.",
            `Cách yêu cầu: ${contact}. Cửa hàng có thể hỏi mã đơn để chắc chắn đúng là bạn.`,
            "Không muốn nhận tin cảm ơn, tin ưu đãi nữa: tắt ở Tài khoản, mục Nhận tin ưu đãi qua Zalo, hoặc trả lời Dừng cho tin đó. Cửa hàng ngừng ngay.",
            "Cửa hàng trả lời trong 2 ngày làm việc. Xem hoặc sửa xong trong 10 ngày. Rút lại đồng ý, hạn chế, phản đối xong trong 15 ngày. Xóa xong trong 20 ngày.",
            "Phần luật buộc phải giữ, như dữ liệu giao dịch, thì chưa xóa được ngay. Cửa hàng nói rõ lý do và chỉ giữ cho mục đích đó.",
            "Khiếu nại về dữ liệu cá nhân được xử lý theo mục Giải quyết khiếu nại. Bạn cũng có thể báo cơ quan bảo vệ dữ liệu cá nhân của Bộ Công an.",
          ],
        },
      ],
    },
    {
      id: "thanh-toan",
      icon: "note",
      name: "Thanh toán",
      about: "Cách trả tiền, điểm và ưu đãi",
      sections: [
        {
          title: "Cách trả tiền",
          items: [
            "Trả khi nhận hàng: bạn trả tiền cho người giao hàng sau khi kiểm hàng.",
            ...(bank ? ["Chuyển khoản: sau khi đặt, đơn hiện mã QR, số tài khoản, số tiền và nội dung. Bạn ghi đúng nội dung để cửa hàng nhận ra tiền của bạn. Cửa hàng nhận được tiền rồi mới giao."] : []),
            "Nhân viên cửa hàng không bao giờ hỏi mật khẩu, mã OTP hay số thẻ của bạn.",
          ],
        },
        {
          title: "Giá và phí",
          items: [
            "Giá sản phẩm là giá bằng đồng Việt Nam, đã gồm các loại thuế phải nộp, chưa gồm phí giao hàng.",
            "Phí giao hàng, tiền giảm và tổng tiền hiện đủ trước khi bạn bấm Đặt hàng. Cửa hàng không thu thêm khoản nào khác.",
          ],
        },
        {
          title: "Điểm, quà và voucher",
          items: [
            "Điểm tính trên tiền hàng và được cộng khi đơn đã giao và đã thanh toán. Mức tính và quà đổi được hiện ở màn hình Điểm.",
            "Mỗi đơn đổi được một quà hoặc voucher. Điểm không đổi thành tiền mặt, không chuyển cho người khác.",
            "Mã giảm giá: trừ vào tiền hàng, không trừ phí giao, không đổi thành tiền mặt. Mức giảm, đơn tối thiểu và hạn dùng ghi trên mã. Mỗi đơn dùng một trong ba: mã giảm giá, quà hoặc voucher đổi điểm, ưu đãi đơn đầu tiên. Đơn hủy thì mã còn hạn dùng lại được.",
            "Mã tặng sau khi nhận hàng: chỉ dùng được trên tài khoản Zalo của bạn. Bạn trả hàng của đơn được tặng thì mã chưa dùng không còn hiệu lực.",
            "Vòng quay, khi cửa hàng có chương trình: mỗi đơn đã nhận được quay một lượt trong 14 ngày, lượt nào cũng trúng mã giảm giá. Các giải và tỉ lệ trúng ghi ở màn hình Vòng quay, kết quả do máy chủ rút ngẫu nhiên đúng tỉ lệ đó. Bạn trả hàng của đơn được quay thì mã chưa dùng không còn hiệu lực.",
            "Giới thiệu bạn bè, khi cửa hàng có chương trình: hai bên được cộng điểm khi đơn đầu tiên của người được giới thiệu đã giao và đã thanh toán. Cùng tài khoản Zalo hoặc cùng số điện thoại thì không tính. Đơn đó hoàn tiền thì điểm bị trừ lại.",
            "Hạng thành viên, khi cửa hàng có chương trình: tính theo tiền hàng của các đơn đã giao và đã thanh toán. Điểm cộng thêm áp dụng cho đơn đặt sau khi lên hạng.",
            "Đơn hủy hoặc hoàn tiền: điểm đã đổi được trả lại, điểm đã cộng từ đơn đó bị trừ.",
          ],
        },
        {
          title: "Hoàn tiền",
          items: [
            `Cửa hàng chuyển khoản về tài khoản bạn cung cấp, trong ${c.hoanTien} kể từ khi hai bên thống nhất hoàn tiền.`,
          ],
        },
      ],
    },
    {
      id: "van-chuyen",
      icon: "truck",
      name: "Vận chuyển",
      about: "Thời gian, phí và nơi giao",
      sections: [
        {
          title: "Cách giao",
          items: [
            "Cửa hàng giao tận nơi, tự giao hoặc qua đơn vị vận chuyển. Khi có mã vận đơn, tên đơn vị và mã hiện trong đơn của bạn.",
            "Cửa hàng giao trong lãnh thổ Việt Nam. Nơi nào đơn vị vận chuyển không tới được, cửa hàng báo cho bạn trước khi gửi.",
          ],
        },
        {
          title: "Thời gian giao",
          items: [
            `Dự kiến ${c.giaoHang} kể từ khi cửa hàng xác nhận đơn. Vùng xa, hải đảo có thể tới ${c.giaoXa}.`,
            "Đơn chuyển khoản tính từ khi cửa hàng nhận được tiền.",
            "Nếu trễ vì thiên tai, dịch bệnh hay lý do khác, cửa hàng báo cho bạn. Bạn có thể chờ tiếp, hoặc hủy và nhận lại đủ tiền đã trả.",
          ],
        },
        {
          title: "Phí giao",
          items: ["Phí tính theo tỉnh thành nhận hàng và hiện trước khi bạn đặt. Đơn đủ mức miễn phí giao thì phí là 0 đồng."],
        },
        {
          title: "Trách nhiệm khi giao",
          items: [
            "Hàng mất hoặc hư hỏng trước khi tới tay bạn là trách nhiệm của cửa hàng. Cửa hàng gửi lại hàng hoặc hoàn tiền.",
            "Đơn vị vận chuyển phải cho biết tình trạng đơn trong lúc giao. Cần hỏi, bạn liên hệ cửa hàng, cửa hàng làm việc với họ thay bạn.",
          ],
        },
      ],
    },
    {
      id: "doi-tra",
      icon: "box",
      name: "Kiểm hàng và đổi trả",
      about: "Đổi hàng, hoàn tiền khi hàng lỗi, sai, thiếu",
      sections: [
        {
          title: "Kiểm hàng khi nhận",
          items: [
            "Bạn được mở gói bên ngoài để xem đúng sản phẩm, đủ số lượng, bao bì nguyên vẹn, còn hạn dùng, trước khi trả tiền.",
            "Bạn chưa mở nắp, chưa bóc tem của sản phẩm và chưa dùng thử lúc kiểm.",
            "Hàng không đúng hoặc hư hỏng: bạn từ chối nhận, không phải trả khoản nào. Nếu người giao không cho kiểm, bạn gọi cửa hàng ngay lúc đó.",
          ],
        },
        {
          title: "Khi nào được đổi trả",
          items: [
            `Hàng lỗi, hư hỏng, hết hạn, giao sai, giao thiếu hoặc không đúng như mô tả: báo trong ${c.baoLoi} kể từ khi nhận. Đã mở hộp mới thấy lỗi vẫn được nhận.`,
            `Bạn đổi ý: báo trong ${c.doiY} kể từ khi nhận, sản phẩm chưa mở, còn nguyên tem và bao bì.`,
            "Không nhận đổi ý với sản phẩm đã mở hoặc đã dùng, vì lý do vệ sinh an toàn thực phẩm.",
            "Hàng có lỗi gây hại cho sức khỏe: cửa hàng thu hồi và hoàn tiền theo luật, không tính các thời hạn trên.",
          ],
        },
        {
          title: "Các bước",
          items: [
            `Bước 1. Bạn ${contact}, kèm mã đơn và ảnh hoặc video tình trạng hàng.`,
            `Bước 2. Cửa hàng trả lời trong ${c.traLoi}, thống nhất đổi hàng, gửi bù hoặc hoàn tiền.`,
            "Bước 3. Bạn gửi hàng lại theo hướng dẫn, hoặc giao cho người tới lấy.",
            `Bước 4. Cửa hàng gửi hàng mới, hoặc hoàn tiền trong ${c.hoanTien}.`,
          ],
        },
        {
          title: "Ai trả phí",
          items: [
            "Lỗi do cửa hàng hoặc vận chuyển: cửa hàng trả toàn bộ phí gửi lại, phí gửi mới, và hoàn cả phí giao ban đầu nếu bạn trả hết đơn.",
            "Bạn đổi ý: bạn trả phí gửi hàng về, phí giao ban đầu không hoàn.",
          ],
        },
        {
          title: "Hủy đơn",
          items: [
            "Đơn chưa gửi đi: hủy không mất phí, tiền đã chuyển được hoàn đủ. Đơn còn chờ xác nhận thì bấm Hủy đơn trong chi tiết đơn, đơn đã xác nhận thì liên hệ cửa hàng.",
            "Nếu cửa hàng cung cấp thông tin sai hoặc thiếu về sản phẩm, bạn có quyền chấm dứt giao dịch trong 30 ngày kể từ ngày đặt theo luật, và được hoàn tiền.",
          ],
        },
      ],
    },
    {
      id: "khieu-nai",
      icon: "chat",
      name: "Giải quyết khiếu nại",
      about: `Trả lời trong ${c.traLoi}`,
      sections: [
        {
          title: "Gửi khiếu nại",
          items: [`Bạn ${contact}.`, "Cho cửa hàng biết mã đơn, việc xảy ra và cách bạn muốn được giải quyết. Có ảnh hoặc video thì gửi kèm. Cửa hàng không thu phí."],
        },
        {
          title: "Cửa hàng xử lý thế nào",
          items: [
            `Bước 1. Báo đã nhận khiếu nại trong ${c.traLoi}.`,
            "Bước 2. Kiểm tra đơn hàng, làm việc với đơn vị vận chuyển hoặc nơi sản xuất nếu cần.",
            "Bước 3. Nói kết quả và cách xử lý. Bạn chưa đồng ý thì hai bên thương lượng tiếp.",
            "Bước 4. Đổi hàng, hoàn tiền hoặc bồi thường theo kết quả đã thống nhất.",
          ],
        },
        {
          title: "Thời hạn giải quyết",
          items: [
            `Hàng lỗi, sai, thiếu, giao trễ: ${c.giaiQuyet} kể từ khi nhận đủ thông tin.`,
            `Thanh toán, hoàn tiền: ${c.giaiQuyet}.`,
            "Dữ liệu cá nhân: theo thời hạn ở Chính sách bảo mật dữ liệu cá nhân.",
            "Việc cần thêm thời gian thì cửa hàng báo trước lý do và ngày có kết quả.",
          ],
        },
        {
          title: "Nếu chưa thỏa đáng",
          items: [
            "Bạn gọi Tổng đài tư vấn, hỗ trợ người tiêu dùng 1800.6838 của Ủy ban Cạnh tranh Quốc gia, hoặc gửi khiếu nại tới cơ quan bảo vệ người tiêu dùng nơi bạn ở.",
            "Hai bên cũng có thể chọn hòa giải, trọng tài hoặc tòa án theo pháp luật Việt Nam. Chính sách này không làm mất quyền nào của bạn theo luật.",
          ],
        },
      ],
    },
  ];
}

export const UPDATED = CAM_KET.ngayCapNhat;
