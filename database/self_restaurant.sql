SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF DB_ID(N'SelfRestaurant') IS NULL
    CREATE DATABASE SelfRestaurant;
GO
USE SelfRestaurant;
GO

/* 1. Chi nhanh, ban */
CREATE TABLE dbo.ChiNhanh (
    ChiNhanhID   INT IDENTITY(1,1) PRIMARY KEY,
    MaChiNhanh   NVARCHAR(30)  NOT NULL UNIQUE,
    TenChiNhanh  NVARCHAR(200) NOT NULL,
    DiaChi       NVARCHAR(300) NULL,
    SoDienThoai  NVARCHAR(20)  NULL,
    TrangThai    NVARCHAR(20)  NOT NULL DEFAULT N'HOAT_DONG'
        CHECK (TrangThai IN (N'HOAT_DONG', N'NGUNG')),
    NgayTao      DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.BanAn (
    BanID       INT IDENTITY(1,1) PRIMARY KEY,
    ChiNhanhID  INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    MaBan       NVARCHAR(20) NOT NULL,
    SoCho       INT NULL,
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'TRONG'
        CHECK (TrangThai IN (N'TRONG', N'DANG_SU_DUNG')),
    MaQR        NVARCHAR(200) NULL,
    CONSTRAINT UQ_BanAn UNIQUE (ChiNhanhID, MaBan)
);
GO

/* 2. Tai khoan, nhan su, doi tac  */
CREATE TABLE dbo.VaiTro (
    VaiTroID  INT IDENTITY(1,1) PRIMARY KEY,
    MaVaiTro  NVARCHAR(30)  NOT NULL UNIQUE,
    TenVaiTro NVARCHAR(100) NOT NULL
);
GO

CREATE TABLE dbo.TaiKhoan (
    TaiKhoanID   INT IDENTITY(1,1) PRIMARY KEY,
    TenDangNhap  NVARCHAR(80)  NOT NULL UNIQUE,
    MatKhauHash  NVARCHAR(255) NOT NULL,
    VaiTroID     INT NOT NULL REFERENCES dbo.VaiTro(VaiTroID),
    ChiNhanhID   INT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    HoTen        NVARCHAR(150) NOT NULL,
    SoDienThoai  NVARCHAR(20)  NULL,
    Email        NVARCHAR(150) NULL,
    TrangThai    NVARCHAR(20)  NOT NULL DEFAULT N'HOAT_DONG'
        CHECK (TrangThai IN (N'HOAT_DONG', N'KHOA', N'VO_HIEU')),
    NgayTao      DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.HoSoNhanVien (
    TaiKhoanID     INT PRIMARY KEY REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ChucDanh       NVARCHAR(100) NULL,
    NgayVaoLam     DATE NULL,
    TuyChonHienThi NVARCHAR(500) NULL
);
GO

CREATE TABLE dbo.DoiTac (
    DoiTacID     INT IDENTITY(1,1) PRIMARY KEY,
    MaDoiTac     NVARCHAR(30)  NOT NULL UNIQUE,
    TenDoiTac    NVARCHAR(200) NOT NULL,
    LoaiDoiTac   NVARCHAR(30)  NOT NULL DEFAULT N'NHA_CUNG_CAP'
        CHECK (LoaiDoiTac IN (N'NHA_CUNG_CAP', N'DOI_TAC_KHAC')),
    DiaChi       NVARCHAR(300) NULL,
    SoDienThoai  NVARCHAR(20)  NULL,
    Email        NVARCHAR(150) NULL,
    NguoiLienHe  NVARCHAR(150) NULL,
    TrangThai    NVARCHAR(20)  NOT NULL DEFAULT N'HOAT_DONG'
        CHECK (TrangThai IN (N'HOAT_DONG', N'NGUNG'))
);
GO

/* the thanh vien, voucher  */
CREATE TABLE dbo.TheThanhVien (
    TheID        INT IDENTITY(1,1) PRIMARY KEY,
    MaThe        NVARCHAR(40)  NOT NULL UNIQUE,
    HoTen        NVARCHAR(150) NOT NULL,
    SoDienThoai  NVARCHAR(20)  NULL,
    DiemTichLuy  INT NOT NULL DEFAULT 0 CHECK (DiemTichLuy >= 0),
    TrangThai    NVARCHAR(20)  NOT NULL DEFAULT N'HOAT_DONG'
        CHECK (TrangThai IN (N'HOAT_DONG', N'KHOA'))
);
GO

CREATE TABLE dbo.Voucher (
    VoucherID   INT IDENTITY(1,1) PRIMARY KEY,
    MaVoucher   NVARCHAR(40)  NOT NULL UNIQUE,
    MoTa        NVARCHAR(300) NULL,
    LoaiGiam    NVARCHAR(20)  NOT NULL CHECK (LoaiGiam IN (N'PHAN_TRAM', N'SO_TIEN')),
    GiaTriGiam  DECIMAL(18,2) NOT NULL CHECK (GiaTriGiam >= 0),
    NgayBatDau  DATE NULL,
    NgayKetThuc DATE NULL,
    TrangThai   NVARCHAR(20)  NOT NULL DEFAULT N'HOAT_DONG'
);
GO

/*  Thuc don */
CREATE TABLE dbo.DanhMucMon (
    DanhMucID  INT IDENTITY(1,1) PRIMARY KEY,
    TenDanhMuc NVARCHAR(120) NOT NULL
);
GO

CREATE TABLE dbo.MonAn (
    MonAnID     INT IDENTITY(1,1) PRIMARY KEY,
    DanhMucID   INT NULL REFERENCES dbo.DanhMucMon(DanhMucID),
    MaMon       NVARCHAR(30)  NOT NULL UNIQUE,
    TenMon      NVARCHAR(200) NOT NULL,
    MoTa        NVARCHAR(500) NULL,
    GiaBan      DECIMAL(18,2) NOT NULL CHECK (GiaBan >= 0),
    HinhAnh     NVARCHAR(300) NULL,
    TrangThaiKD NVARCHAR(20)  NOT NULL DEFAULT N'DANG_BAN'
        CHECK (TrangThaiKD IN (N'DANG_BAN', N'NGUNG_BAN'))
);
GO

CREATE TABLE dbo.MenuTrongNgay (
    MenuNgayID      INT IDENTITY(1,1) PRIMARY KEY,
    ChiNhanhID      INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    MonAnID         INT NOT NULL REFERENCES dbo.MonAn(MonAnID),
    NgayApDung      DATE NOT NULL,
    DangPhucVu      BIT NOT NULL DEFAULT 1,
    NguoiCapNhatID  INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiemCapNhat DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_MenuNgay UNIQUE (ChiNhanhID, MonAnID, NgayApDung)
);
GO

CREATE TABLE dbo.HanMucMonNgay (
    HanMucID        INT IDENTITY(1,1) PRIMARY KEY,
    ChiNhanhID      INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    MonAnID         INT NOT NULL REFERENCES dbo.MonAn(MonAnID),
    NgayApDung      DATE NOT NULL,
    SoLuongDeXuat   INT NOT NULL CHECK (SoLuongDeXuat >= 0),
    SoLuongXacNhan  INT NULL,
    SoLuongDaBan    INT NOT NULL DEFAULT 0 CHECK (SoLuongDaBan >= 0),
    SoLuongHoan     INT NOT NULL DEFAULT 0 CHECK (SoLuongHoan >= 0),
    TrangThai       NVARCHAR(20) NOT NULL DEFAULT N'CHO_DUYET'
        CHECK (TrangThai IN (N'CHO_DUYET', N'DA_XAC_NHAN')),
    NguoiDeXuatID   INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    NguoiXacNhanID  INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiemDeXuat  DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    ThoiDiemXacNhan DATETIME2(0) NULL,
    CONSTRAINT UQ_HanMuc UNIQUE (ChiNhanhID, MonAnID, NgayApDung),
    CONSTRAINT CK_HanMuc_XN CHECK (SoLuongXacNhan IS NULL OR SoLuongXacNhan >= 0)
);
GO

/* 7. Ca lam, cham cong */
CREATE TABLE dbo.CaLam (
    CaLamID     INT IDENTITY(1,1) PRIMARY KEY,
    ChiNhanhID  INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    ThoiDiemBat DATETIME2(0) NOT NULL,
    ThoiDiemKet DATETIME2(0) NOT NULL,
    MoTa        NVARCHAR(200) NULL,
    CONSTRAINT UQ_CaLam UNIQUE (ChiNhanhID, ThoiDiemBat, ThoiDiemKet)
);
GO

CREATE TABLE dbo.DangKyCa (
    DangKyID    INT IDENTITY(1,1) PRIMARY KEY,
    TaiKhoanID  INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    CaLamID     INT NOT NULL REFERENCES dbo.CaLam(CaLamID),
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'CHO_DUYET'
        CHECK (TrangThai IN (N'CHO_DUYET', N'DA_DUYET', N'TU_CHOI', N'DA_HUY')),
    NguoiDuyetID INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    LyDo        NVARCHAR(300) NULL,
    ThoiDiem    DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.ChamCong (
    ChamCongID    INT IDENTITY(1,1) PRIMARY KEY,
    TaiKhoanID    INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    CaLamID       INT NOT NULL REFERENCES dbo.CaLam(CaLamID),
    GioVao        TIME NOT NULL,
    GioRa         TIME NULL,
    ThoiDiem      DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    NguoiChamID   INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID)
);
GO

CREATE TABLE dbo.NhuCauNguyenLieu (
    NLCID       INT IDENTITY(1,1) PRIMARY KEY,
    TaiKhoanID  INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    TenNguyenLieu NVARCHAR(100) NOT NULL,
    SoLuong     INT NOT NULL CHECK (SoLuong > 0),
    DonVi       NVARCHAR(20) NOT NULL,
    GhiChu      NVARCHAR(300) NULL,
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'CHO_XU_LY'
        CHECK (TrangThai IN (N'CHO_XU_LY', N'DA_XU_LY')),
    ThoiDiem    DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

/* 8. Kho, nhap xuat, kiem ke */
CREATE TABLE dbo.NguyenLieu (
    NguyenLieuID INT IDENTITY(1,1) PRIMARY KEY,
    TenNguyenLieu NVARCHAR(100) NOT NULL,
    DonVi        NVARCHAR(20) NOT NULL,
    SoLuongToiThieu INT NOT NULL DEFAULT 0,
    CONSTRAINT UQ_NguyenLieu UNIQUE (TenNguyenLieu)
);
GO

CREATE TABLE dbo.TonKho (
    TonKhoID     INT IDENTITY(1,1) PRIMARY KEY,
    NguyenLieuID INT NOT NULL REFERENCES dbo.NguyenLieu(NguyenLieuID),
    ChiNhanhID   INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    SoLuong      INT NOT NULL DEFAULT 0 CHECK (SoLuong >= 0),
    CONSTRAINT UQ_TonKho UNIQUE (NguyenLieuID, ChiNhanhID)
);
GO

CREATE TABLE dbo.NhapKho (
    NhapKhoID   INT IDENTITY(1,1) PRIMARY KEY,
    DoiTacID    INT NULL REFERENCES dbo.DoiTac(DoiTacID),
    NgayNhap    DATE NOT NULL,
    SoTien      DECIMAL(18,2) NOT NULL CHECK (SoTien >= 0),
    NguoiNhapID INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'DANG_GIAO'
        CHECK (TrangThai IN (N'DANG_GIAO', N'DA_NHAP', N'HOAN_TAT'))
);
GO

CREATE TABLE dbo.ChiTietNhap (
    ChiTietNhapID INT IDENTITY(1,1) PRIMARY KEY,
    NhapKhoID     INT NOT NULL REFERENCES dbo.NhapKho(NhapKhoID),
    NguyenLieuID  INT NOT NULL REFERENCES dbo.NguyenLieu(NguyenLieuID),
    SoLuongDuKien INT NOT NULL CHECK (SoLuongDuKien > 0),
    SoLuongThuc  INT NOT NULL CHECK (SoLuongThuc >= 0),
    SoTien       DECIMAL(18,2) NOT NULL CHECK (SoTien >= 0),
    LyDo         NVARCHAR(300) NULL
);
GO

CREATE TABLE dbo.XuatKho (
    XuatKhoID   INT IDENTITY(1,1) PRIMARY KEY,
    LoaiXuat    NVARCHAR(30) NOT NULL
        CHECK (LoaiXuat IN (N'PHAN_BO', N'TIEU_DUNG', N'KIEM_KE', N'KHAC')),
    ThoiDiem    DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.ChiTietXuat (
    ChiTietXuatID INT IDENTITY(1,1) PRIMARY KEY,
    XuatKhoID     INT NOT NULL REFERENCES dbo.XuatKho(XuatKhoID),
    NguyenLieuID  INT NOT NULL REFERENCES dbo.NguyenLieu(NguyenLieuID),
    SoLuong       INT NOT NULL CHECK (SoLuong > 0),
    DonGia        DECIMAL(18,2) NOT NULL CHECK (DonGia >= 0),
    LyDo          NVARCHAR(300) NULL
);
GO

CREATE TABLE dbo.KiemKe (
    KiemKeID    INT IDENTITY(1,1) PRIMARY KEY,
    ThoiDiemBat DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    ThoiDiemKet DATETIME2(0) NULL,
    NguoiLamID  INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'DANG_LAM'
        CHECK (TrangThai IN (N'DANG_LAM', N'DA_LAM'))
);
GO

CREATE TABLE dbo.ChiTietKiemKe (
    ChiTietKiemKeID INT IDENTITY(1,1) PRIMARY KEY,
    KiemKeID        INT NOT NULL REFERENCES dbo.KiemKe(KiemKeID),
    NguyenLieuID    INT NOT NULL REFERENCES dbo.NguyenLieu(NguyenLieuID),
    SoLuongHeThong INT NOT NULL CHECK (SoLuongHeThong >= 0),
    SoLuongThuc     INT NOT NULL CHECK (SoLuongThuc >= 0),
    ChenhLech       INT NOT NULL,
    LyDo            NVARCHAR(300) NULL
);
GO

/*  Audit, bao cao */
CREATE TABLE dbo.Audit (
    AuditID    INT IDENTITY(1,1) PRIMARY KEY,
    TaiKhoanID INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    TableName  NVARCHAR(100) NOT NULL,
    RecordID   NVARCHAR(100) NOT NULL,
    Action     NVARCHAR(20) NOT NULL
        CHECK (Action IN (N'THEM', N'SUA', N'XOA')),
    ThoiDiem   DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    GhiChu     NVARCHAR(500) NULL
);
GO


/* Don hang, che bien, giao mon  */
CREATE TABLE dbo.DonHang (
    DonHangID     INT IDENTITY(1,1) PRIMARY KEY,
    MaDon         NVARCHAR(30) NOT NULL UNIQUE,
    ChiNhanhID    INT NOT NULL REFERENCES dbo.ChiNhanh(ChiNhanhID),
    BanID         INT NOT NULL REFERENCES dbo.BanAn(BanID),
    TheID         INT NULL REFERENCES dbo.TheThanhVien(TheID),
    VoucherID     INT NULL REFERENCES dbo.Voucher(VoucherID),
    ThoiDiemDat   DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    TongTienHang  DECIMAL(18,2) NOT NULL DEFAULT 0,
    TienGiam      DECIMAL(18,2) NOT NULL DEFAULT 0,
    PhuThu        DECIMAL(18,2) NOT NULL DEFAULT 0,
    TongThanhToan DECIMAL(18,2) NOT NULL DEFAULT 0,
    TrangThai     NVARCHAR(20) NOT NULL DEFAULT N'MO'
        CHECK (TrangThai IN (N'MO', N'DA_THANH_TOAN', N'HUY')),
    CONSTRAINT CK_Don_Tien CHECK (
        TongTienHang >= 0 AND TienGiam >= 0 AND PhuThu >= 0 AND TongThanhToan >= 0)
);
GO

CREATE TABLE dbo.LichSuDiem (
    LichSuDiemID INT IDENTITY(1,1) PRIMARY KEY,
    TheID        INT NOT NULL REFERENCES dbo.TheThanhVien(TheID),
    DonHangID    INT NULL REFERENCES dbo.DonHang(DonHangID),
    SoDiem       INT NOT NULL,
    LyDo         NVARCHAR(200) NULL,
    ThoiDiem     DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.ChiTietDon (
    ChiTietID         INT IDENTITY(1,1) PRIMARY KEY,
    DonHangID         INT NOT NULL REFERENCES dbo.DonHang(DonHangID),
    MonAnID           INT NOT NULL REFERENCES dbo.MonAn(MonAnID),
    SoLuong           INT NOT NULL CHECK (SoLuong > 0),
    DonGia            DECIMAL(18,2) NOT NULL CHECK (DonGia >= 0),
    GhiChu            NVARCHAR(300) NULL,
    TrangThai         NVARCHAR(20) NOT NULL DEFAULT N'DA_GUI'
        CHECK (TrangThai IN (
            N'DA_GUI', N'DANG_CHUAN_BI', N'SAN_SANG',
            N'DANG_GIAO', N'DA_PHUC_VU', N'DA_HUY')),
    NguoiPhuTrachID   INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiemGui       DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    ThoiDiemBatDauNau DATETIME2(0) NULL,
    ThoiDiemSanSang   DATETIME2(0) NULL,
    ThoiDiemNhanGiao  DATETIME2(0) NULL,
    ThoiDiemPhucVu    DATETIME2(0) NULL
);
GO

CREATE TABLE dbo.LichSuTrangThaiMon (
    LichSuID        INT IDENTITY(1,1) PRIMARY KEY,
    ChiTietID       INT NOT NULL REFERENCES dbo.ChiTietDon(ChiTietID),
    TrangThaiCu     NVARCHAR(20) NULL,
    TrangThaiMoi    NVARCHAR(20) NOT NULL,
    NguoiThucHienID INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiem        DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    GhiChu          NVARCHAR(300) NULL
);
GO

CREATE TABLE dbo.HuyMon (
    HuyMonID   INT IDENTITY(1,1) PRIMARY KEY,
    ChiTietID  INT NOT NULL REFERENCES dbo.ChiTietDon(ChiTietID),
    SoLuongHuy INT NOT NULL CHECK (SoLuongHuy > 0),
    LyDo       NVARCHAR(300) NOT NULL,
    HoanHanMuc BIT NOT NULL,
    NguoiHuyID INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiem   DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.NhiemVuGiao (
    NhiemVuID  INT IDENTITY(1,1) PRIMARY KEY,
    ChiTietID  INT NOT NULL REFERENCES dbo.ChiTietDon(ChiTietID),
    NhanVienID INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    HanhDong   NVARCHAR(20) NOT NULL
        CHECK (HanhDong IN (N'NHAN', N'TRA', N'XAC_NHAN_GIAO', N'PHAN_CONG_LAI')),
    ThoiDiem   DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    GhiChu     NVARCHAR(300) NULL
);
GO

CREATE TABLE dbo.SuCoGiaoMon (
    SuCoID      INT IDENTITY(1,1) PRIMARY KEY,
    ChiTietID   INT NOT NULL REFERENCES dbo.ChiTietDon(ChiTietID),
    LoaiSuCo    NVARCHAR(30) NOT NULL
        CHECK (LoaiSuCo IN (N'SAI_MON', N'THIEU_MON', N'NHAM_BAN', N'HU_HONG', N'KHONG_THE_GIAO')),
    MoTa        NVARCHAR(500) NOT NULL,
    NguoiBaoID  INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    ThoiDiem    DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    TrangThai   NVARCHAR(20) NOT NULL DEFAULT N'MO'
        CHECK (TrangThai IN (N'MO', N'DANG_XU_LY', N'DA_XU_LY')),
    NguoiXuLyID INT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    KetQuaXuLy  NVARCHAR(500) NULL
);
GO

/* 6. Thanh toan */
CREATE TABLE dbo.ThanhToan (
    ThanhToanID   INT IDENTITY(1,1) PRIMARY KEY,
    MaGiaoDich    NVARCHAR(40) NOT NULL UNIQUE,
    DonHangID     INT NOT NULL REFERENCES dbo.DonHang(DonHangID),
    ThuNganID     INT NOT NULL REFERENCES dbo.TaiKhoan(TaiKhoanID),
    PhuongThuc    NVARCHAR(20) NOT NULL DEFAULT N'TIEN_MAT',
    SoTienNhan    DECIMAL(18,2) NOT NULL CHECK (SoTienNhan >= 0),
    TienThua      DECIMAL(18,2) NOT NULL CHECK (TienThua >= 0),
    TrangThai     NVARCHAR(20) NOT NULL DEFAULT N'THANH_CONG'
        CHECK (TrangThai IN (N'CHO_THANH_TOAN', N'THANH_CONG', N'THAT_BAI', N'DA_HOAN_TIEN')),
    ThoiDiem      DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    GiaoDichGocID INT NULL REFERENCES dbo.ThanhToan(ThanhToanID)
);
GO

INSERT INTO dbo.VaiTro (MaVaiTro, TenVaiTro) VALUES
    (N'GIAM_DOC', N'Giam doc'),
    (N'QUAN_LY', N'Quan ly'),
    (N'DAU_BEP', N'Dau bep'),
    (N'BE_DO', N'Nhan vien be do'),
    (N'THU_NGAN', N'Thu ngan');
GO
