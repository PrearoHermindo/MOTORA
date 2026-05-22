import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { FreightsService } from './freights.service';
import { CreateFreightSimpleDto } from './dto/create-freight-simple.dto';
import { CreateFreightAdvancedDto } from './dto/create-freight-advanced.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('freights')
export class FreightsController {
  constructor(private freightsService: FreightsService) {}

  @Get()
  findAll(@Request() req) {
    return this.freightsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.freightsService.findOne(id, req.user.id);
  }

  @Post('simple')
  createSimple(@Body() dto: CreateFreightSimpleDto, @Request() req) {
    return this.freightsService.createSimple(req.user.id, dto);
  }

  @Post('advanced')
  createAdvanced(@Body() dto: CreateFreightAdvancedDto, @Request() req) {
    return this.freightsService.createAdvanced(req.user.id, dto);
  }

  @Post('advanced/preview')
  calculatePreview(@Body() dto: CreateFreightAdvancedDto) {
    return this.freightsService.calculateAdvancedPreview(dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.freightsService.remove(id, req.user.id);
  }
}
