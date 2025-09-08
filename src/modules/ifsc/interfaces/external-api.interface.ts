export interface ExternalApiResponse {
  IFSC: string;
  BANK: string;
  BRANCH: string;
  ADDRESS: string;
  CONTACT: string;
  CITY: string;
  RTGS: boolean;
  NEFT: boolean;
  IMPS: boolean;
  UPI: boolean;
  MICR: string;
  STATE: string;
  DISTRICT: string;
}

export interface IExternalApiService {
  fetchIfscData(ifscCode: string): Promise<ExternalApiResponse>;
}