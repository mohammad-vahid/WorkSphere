import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { NotesService } from './notes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@ApiTags('Personal Notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a personal note' })
  create(@Body() body: CreateNoteDto, @Req() request: any) {
    return this.notesService.create(request.user.id, body.title, body.content);
  }

  @Get()
  @ApiOperation({ summary: 'Get my personal notes' })
  findAll(@Req() request: any) {
    return this.notesService.findAll(request.user.id);
  }
  @Get('deleted')
  @ApiOperation({ summary: 'Get my deleted personal notes' })
  findDeleted(@Req() request: any) {
    return this.notesService.findDeleted(request.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one personal note' })
  findOne(@Param('id', ParseIntPipe) id: number, @Req() request: any) {
    return this.notesService.findOne(id, request.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a personal note' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNoteDto,
    @Req() request: any,
  ) {
    return this.notesService.update(
      id,
      request.user.id,
      body.title,
      body.content,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a personal note' })
  remove(@Param('id', ParseIntPipe) id: number, @Req() request: any) {
    return this.notesService.remove(id, request.user.id);
  }
  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore a deleted personal note' })
  restore(@Param('id', ParseIntPipe) id: number, @Req() request: any) {
    return this.notesService.restore(id, request.user.id);
  }
}
