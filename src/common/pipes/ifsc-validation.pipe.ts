import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class IfscValidationPipe implements PipeTransform {
  private readonly ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'param' && metadata.data === 'ifsc') {
      const ifscCode = value?.toString().toUpperCase();
      
      if (!ifscCode) {
        throw new BadRequestException('IFSC code is required');
      }
      
      if (ifscCode.length !== 11) {
        throw new BadRequestException('IFSC code must be exactly 11 characters long');
      }
      
      if (!this.ifscRegex.test(ifscCode)) {
        throw new BadRequestException(
          'Invalid IFSC code format. Format should be: ABCD0123456'
        );
      }
      
      return ifscCode;
    }
    
    return value;
  }
}