export declare class CompanyDto {
    rut: string;
    businessName: string;
    tradeName?: string;
    industry: string;
    address?: string;
    commune?: string;
    phone?: string;
}
export declare class OwnerDto {
    fullName: string;
    email: string;
    password: string;
}
export declare class RegisterDto {
    company: CompanyDto;
    owner: OwnerDto;
}
