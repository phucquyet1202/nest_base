import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ExampleService } from '../services/example.service';
import { CreateExampleDto } from '../dto/create-example.dto';
import { UpdateExampleDto } from '../dto/update-example.dto';
import { QueryExampleDto } from '../dto/query-example.dto';
import { ResponseHelper } from '../../../common/helpers/response.helper';

@Controller('examples')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateExampleDto, @Res() res: Response) {
    const data = await this.exampleService.create(createDto);
    return ResponseHelper.created(res, data, 'Example created successfully');
  }

  @Get()
  async findAll(@Query() queryDto: QueryExampleDto, @Res() res: Response) {
    const result = await this.exampleService.findAll(queryDto);
    return ResponseHelper.pagination(
      res,
      result.data,
      result.total,
      result.page,
      result.limit,
      'Examples retrieved successfully',
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const data = await this.exampleService.findOne(id);
    return ResponseHelper.success(res, data, 'Example retrieved successfully');
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateExampleDto,
    @Res() res: Response,
  ) {
    const data = await this.exampleService.update(id, updateDto);
    return ResponseHelper.success(res, data, 'Example updated successfully');
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Res() res: Response) {
    await this.exampleService.remove(id);
    return ResponseHelper.noContent(res);
  }
}

